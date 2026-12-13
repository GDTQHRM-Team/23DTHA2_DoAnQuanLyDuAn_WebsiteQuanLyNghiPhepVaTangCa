import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { getPool, getSqlModule, withTransaction } from '@/lib/db';
import { hydrateRequests } from '@/lib/requests-query';
import {
  buildApprovalChain,
  calculateDaysCount,
  formatRequestCode,
  LEAVE_TYPE_LABEL_VI,
} from '@/lib/workflow';
import { notifyApproverRole } from '@/lib/notifications';
import { LeaveType } from '@/types/user';

const VALID_LEAVE_TYPES: LeaveType[] = ['annual', 'sick', 'personal', 'unpaid'];

export async function GET(req: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status');

  const sql = getSqlModule();
  const pool = await getPool();
  const request = pool.request().input('userId', sql.Int, auth.user.id);

  let where = `r.user_id = @userId AND r.type = 'leave'`;
  if (status && ['pending', 'approved', 'rejected', 'cancelled'].includes(status)) {
    request.input('status', sql.NVarChar(20), status);
    where += ` AND r.status = @status`;
  }

  const res = await request.query(`
    SELECT
      r.*,
      u.name AS user_name,
      u.employee_code,
      u.avatar,
      d.name AS department_name,
      cb.name AS created_by_name
    FROM dbo.Requests r
    JOIN dbo.Users u ON u.id = r.user_id
    JOIN dbo.Departments d ON d.id = u.department_id
    JOIN dbo.Users cb ON cb.id = r.created_by_id
    WHERE ${where}
    ORDER BY r.created_at DESC, r.id DESC;
  `);

  const items = await hydrateRequests(res.recordset, true);
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const leaveType = String(body.leaveType || 'annual') as LeaveType;
    const startDate = String(body.startDate || '').trim();
    const endDate = String(body.endDate || startDate).trim();
    const isHalfDay = Boolean(body.isHalfDay);
    const reason = String(body.reason || '').trim();

    if (!VALID_LEAVE_TYPES.includes(leaveType)) {
      return NextResponse.json({ error: 'Loại nghỉ phép không hợp lệ.' }, { status: 400 });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate) || !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) {
      return NextResponse.json({ error: 'Định dạng ngày không hợp lệ.' }, { status: 400 });
    }
    if (endDate < startDate) {
      return NextResponse.json(
        { error: 'Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu.' },
        { status: 400 }
      );
    }
    if (isHalfDay && startDate !== endDate) {
      return NextResponse.json(
        { error: 'Nghỉ nửa ngày chỉ áp dụng khi ngày bắt đầu và kết thúc trùng nhau.' },
        { status: 400 }
      );
    }
    if (!reason || reason.length < 3) {
      return NextResponse.json({ error: 'Vui lòng nhập lý do nghỉ phép (tối thiểu 3 ký tự).' }, { status: 400 });
    }

    const daysCount = calculateDaysCount(startDate, endDate, isHalfDay);
    if (daysCount <= 0) {
      return NextResponse.json({ error: 'Số ngày nghỉ không hợp lệ.' }, { status: 400 });
    }

    const createdId = await withTransaction(async (tx, sql) => {
      // Check overlapping leave requests
      const overlapRes = await new sql.Request(tx)
        .input('userId', sql.Int, auth.user.id)
        .input('startDate', sql.Date, startDate)
        .input('endDate', sql.Date, endDate)
        .query(`
          SELECT TOP 1 request_code
          FROM dbo.Requests
          WHERE user_id = @userId
            AND type = 'leave'
            AND status IN ('pending', 'approved')
            AND start_date <= @endDate
            AND end_date >= @startDate;
        `);

      if (overlapRes.recordset.length > 0) {
        throw new Error(`OVERLAP:${overlapRes.recordset[0].request_code}`);
      }

      // Check remaining annual leave balance if leaveType === 'annual'
      if (leaveType === 'annual') {
        const balRes = await new sql.Request(tx)
          .input('userId', sql.Int, auth.user.id)
          .query(`
            SELECT
              CAST(annual_leave_total AS FLOAT) AS total,
              CAST(annual_leave_used AS FLOAT) AS used,
              ISNULL((
                SELECT CAST(SUM(days_count) AS FLOAT)
                FROM dbo.Requests
                WHERE user_id = @userId
                  AND type = 'leave'
                  AND leave_type = 'annual'
                  AND status = 'pending'
              ), 0) AS pending_days
            FROM dbo.Users
            WHERE id = @userId;
          `);
        const bal = balRes.recordset[0];
        const available = Number(bal.total) - Number(bal.used) - Number(bal.pending_days);
        if (daysCount > available) {
          throw new Error(`INSUFFICIENT_BALANCE:${available.toFixed(1)}`);
        }
      }

      const chain = buildApprovalChain(auth.user.role, 'leave', daysCount);
      const requestCode = formatRequestCode('leave');

      const insertRes = await new sql.Request(tx)
        .input('request_code', sql.NVarChar(30), requestCode)
        .input('user_id', sql.Int, auth.user.id)
        .input('created_by_id', sql.Int, auth.user.id)
        .input('leave_type', sql.NVarChar(20), leaveType)
        .input('start_date', sql.Date, startDate)
        .input('end_date', sql.Date, endDate)
        .input('days_count', sql.Decimal(5, 1), daysCount)
        .input('reason', sql.NVarChar(500), reason)
        .input('total_steps', sql.Int, chain.length)
        .query(`
          INSERT INTO dbo.Requests (
            request_code, user_id, created_by_id, type, leave_type,
            start_date, end_date, days_count, hours_count, reason,
            status, current_step, total_steps
          )
          OUTPUT INSERTED.id
          VALUES (
            @request_code, @user_id, @created_by_id, 'leave', @leave_type,
            @start_date, @end_date, @days_count, 0, @reason,
            'pending', 1, @total_steps
          );
        `);

      const reqId = Number(insertRes.recordset[0].id);

      for (let i = 0; i < chain.length; i++) {
        await new sql.Request(tx)
          .input('request_id', sql.Int, reqId)
          .input('step_order', sql.Int, i + 1)
          .input('approver_role', sql.NVarChar(20), chain[i])
          .input('status', sql.NVarChar(20), i === 0 ? 'pending' : 'waiting')
          .query(`
            INSERT INTO dbo.ApprovalSteps (request_id, step_order, approver_role, status)
            VALUES (@request_id, @step_order, @approver_role, @status);
          `);
      }

      await new sql.Request(tx)
        .input('request_id', sql.Int, reqId)
        .input('actor_id', sql.Int, auth.user.id)
        .input('actor_role', sql.NVarChar(20), auth.user.role)
        .input('comment', sql.NVarChar(500), `Gửi đơn ${LEAVE_TYPE_LABEL_VI[leaveType]} (${daysCount} ngày)`)
        .query(`
          INSERT INTO dbo.ApprovalHistory (request_id, actor_id, actor_role, action, step_order, comment)
          VALUES (@request_id, @actor_id, @actor_role, 'submitted', NULL, @comment);
        `);

      await notifyApproverRole(tx, sql, {
        role: chain[0],
        departmentId: auth.user.departmentId,
        excludeUserId: auth.user.id,
        type: 'approval',
        title: `Đơn nghỉ phép mới #${requestCode} chờ duyệt`,
        message: `${auth.user.name} xin ${LEAVE_TYPE_LABEL_VI[leaveType].toLowerCase()} ${daysCount} ngày (${startDate} - ${endDate}).`,
        relatedRequestId: reqId,
      });

      return reqId;
    });

    const sql = getSqlModule();
    const pool = await getPool();
    const rowRes = await pool
      .request()
      .input('id', sql.Int, createdId)
      .query(`
        SELECT r.*, u.name AS user_name, u.employee_code, u.avatar, d.name AS department_name, cb.name AS created_by_name
        FROM dbo.Requests r
        JOIN dbo.Users u ON u.id = r.user_id
        JOIN dbo.Departments d ON d.id = u.department_id
        JOIN dbo.Users cb ON cb.id = r.created_by_id
        WHERE r.id = @id;
      `);

    const items = await hydrateRequests(rowRes.recordset, true);
    return NextResponse.json({ item: items[0] }, { status: 201 });
  } catch (err) {
    const msg = (err as Error).message || '';
    if (msg.startsWith('OVERLAP:')) {
      const code = msg.split(':')[1];
      return NextResponse.json(
        { error: `Khoảng thời gian này bị trùng với đơn nghỉ phép #${code} đã có.` },
        { status: 400 }
      );
    }
    if (msg.startsWith('INSUFFICIENT_BALANCE:')) {
      const avail = msg.split(':')[1];
      return NextResponse.json(
        { error: `Số ngày phép năm khả dụng không đủ (còn ${avail} ngày sau khi trừ các đơn đang chờ).` },
        { status: 400 }
      );
    }
    console.error('Create leave error:', err);
    return NextResponse.json({ error: 'Không thể tạo đơn nghỉ phép.' }, { status: 500 });
  }
}
