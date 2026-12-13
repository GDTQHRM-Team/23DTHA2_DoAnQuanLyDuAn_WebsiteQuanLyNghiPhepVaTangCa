import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { getPool, getSqlModule, withTransaction } from '@/lib/db';
import { hydrateRequests } from '@/lib/requests-query';
import { buildApprovalChain, formatRequestCode } from '@/lib/workflow';
import { createNotification, notifyApproverRole } from '@/lib/notifications';
import { UserRole } from '@/types/user';

const MONTHLY_OT_LIMIT = 40;

export async function GET(req: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { searchParams } = new URL(req.url);
  const scope = searchParams.get('scope') || 'mine';

  const sql = getSqlModule();
  const pool = await getPool();
  const request = pool.request().input('userId', sql.Int, auth.user.id);

  let where = `r.type = 'overtime' AND r.user_id = @userId`;
  if (scope === 'team' && auth.user.role === 'manager') {
    request.input('deptId', sql.Int, auth.user.departmentId);
    where = `r.type = 'overtime' AND u.department_id = @deptId`;
  } else if (scope === 'all' && (auth.user.role === 'hr' || auth.user.role === 'admin')) {
    where = `r.type = 'overtime'`;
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
    const date = String(body.date || body.startDate || '').trim();
    const hours = Number(body.hours || 0);
    const reason = String(body.reason || '').trim();
    const targetUserId = body.targetUserId ? Number(body.targetUserId) : auth.user.id;

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json({ error: 'Ngày tăng ca không hợp lệ.' }, { status: 400 });
    }
    if (Number.isNaN(hours) || hours < 0.5 || hours > 12) {
      return NextResponse.json({ error: 'Số giờ tăng ca phải từ 0.5 đến 12 giờ/ngày.' }, { status: 400 });
    }
    if (!reason || reason.length < 3) {
      return NextResponse.json({ error: 'Vui lòng nhập lý do tăng ca.' }, { status: 400 });
    }

    if (targetUserId !== auth.user.id && auth.user.role !== 'manager') {
      return NextResponse.json(
        { error: 'Chỉ Trưởng phòng mới có quyền đăng ký tăng ca cho thành viên nhóm.' },
        { status: 403 }
      );
    }

    const createdId = await withTransaction(async (tx, sql) => {
      const targetRes = await new sql.Request(tx)
        .input('targetId', sql.Int, targetUserId)
        .query(`
          SELECT id, name, role, department_id, is_active
          FROM dbo.Users
          WHERE id = @targetId;
        `);

      const target = targetRes.recordset[0];
      if (!target || !target.is_active) {
        throw new Error('TARGET_NOT_FOUND');
      }
      if (
        targetUserId !== auth.user.id &&
        Number(target.department_id) !== auth.user.departmentId
      ) {
        throw new Error('DIFFERENT_DEPARTMENT');
      }

      // Check monthly OT hours cap
      const monthRes = await new sql.Request(tx)
        .input('targetId', sql.Int, targetUserId)
        .input('targetDate', sql.Date, date)
        .query(`
          SELECT ISNULL(CAST(SUM(hours_count) AS FLOAT), 0) AS used_hours
          FROM dbo.Requests
          WHERE user_id = @targetId
            AND type = 'overtime'
            AND status IN ('pending', 'approved')
            AND YEAR(start_date) = YEAR(@targetDate)
            AND MONTH(start_date) = MONTH(@targetDate);
        `);

      const usedHours = Number(monthRes.recordset[0]?.used_hours || 0);
      if (usedHours + hours > MONTHLY_OT_LIMIT) {
        throw new Error(`OT_LIMIT:${usedHours.toFixed(1)}`);
      }

      const chain = buildApprovalChain(target.role as UserRole, 'overtime', hours);
      const isManagerCreatedForMember =
        auth.user.role === 'manager' && targetUserId !== auth.user.id && chain[0] === 'manager';

      const currentStep = isManagerCreatedForMember && chain.length > 1 ? 2 : 1;
      const initialStatus =
        isManagerCreatedForMember && chain.length === 1 ? 'approved' : 'pending';
      const requestCode = formatRequestCode('overtime');

      const insertRes = await new sql.Request(tx)
        .input('request_code', sql.NVarChar(30), requestCode)
        .input('user_id', sql.Int, targetUserId)
        .input('created_by_id', sql.Int, auth.user.id)
        .input('start_date', sql.Date, date)
        .input('end_date', sql.Date, date)
        .input('hours_count', sql.Decimal(5, 1), hours)
        .input('reason', sql.NVarChar(500), reason)
        .input('status', sql.NVarChar(20), initialStatus)
        .input('current_step', sql.Int, currentStep)
        .input('total_steps', sql.Int, chain.length)
        .query(`
          INSERT INTO dbo.Requests (
            request_code, user_id, created_by_id, type, leave_type,
            start_date, end_date, days_count, hours_count, reason,
            status, current_step, total_steps
          )
          OUTPUT INSERTED.id
          VALUES (
            @request_code, @user_id, @created_by_id, 'overtime', NULL,
            @start_date, @end_date, 0, @hours_count, @reason,
            @status, @current_step, @total_steps
          );
        `);

      const reqId = Number(insertRes.recordset[0].id);

      for (let i = 0; i < chain.length; i++) {
        const stepOrder = i + 1;
        let stepStatus: 'pending' | 'waiting' | 'approved' =
          stepOrder === currentStep ? 'pending' : 'waiting';
        let approverId: number | null = null;
        let comment: string | null = null;
        let actedAt: Date | null = null;

        if (isManagerCreatedForMember && stepOrder === 1) {
          stepStatus = 'approved';
          approverId = auth.user.id;
          comment = 'Trưởng phòng trực tiếp phân công tăng ca';
          actedAt = new Date();
        }

        await new sql.Request(tx)
          .input('request_id', sql.Int, reqId)
          .input('step_order', sql.Int, stepOrder)
          .input('approver_role', sql.NVarChar(20), chain[i])
          .input('approver_id', sql.Int, approverId)
          .input('status', sql.NVarChar(20), stepStatus)
          .input('comment', sql.NVarChar(500), comment)
          .input('acted_at', sql.DateTime2, actedAt)
          .query(`
            INSERT INTO dbo.ApprovalSteps (
              request_id, step_order, approver_role, approver_id, status, comment, acted_at
            )
            VALUES (
              @request_id, @step_order, @approver_role, @approver_id, @status, @comment, @acted_at
            );
          `);
      }

      await new sql.Request(tx)
        .input('request_id', sql.Int, reqId)
        .input('actor_id', sql.Int, auth.user.id)
        .input('actor_role', sql.NVarChar(20), auth.user.role)
        .input(
          'comment',
          sql.NVarChar(500),
          isManagerCreatedForMember
            ? `Trưởng phòng ${auth.user.name} đăng ký tăng ca ${hours}h cho ${target.name}`
            : `Đăng ký tăng ca ${hours} giờ ngày ${date}`
        )
        .query(`
          INSERT INTO dbo.ApprovalHistory (request_id, actor_id, actor_role, action, step_order, comment)
          VALUES (@request_id, @actor_id, @actor_role, 'submitted', NULL, @comment);
        `);

      if (isManagerCreatedForMember) {
        await createNotification(tx, sql, {
          userId: targetUserId,
          type: 'overtime',
          title: `Bạn được phân công tăng ca #${requestCode}`,
          message: `Trưởng phòng ${auth.user.name} đã đăng ký ${hours} giờ OT ngày ${date} cho bạn.`,
          relatedRequestId: reqId,
        });
      }

      if (initialStatus === 'pending') {
        const nextRole = chain[currentStep - 1];
        await notifyApproverRole(tx, sql, {
          role: nextRole,
          departmentId: Number(target.department_id),
          excludeUserId: auth.user.id,
          type: 'overtime',
          title: `Đơn tăng ca #${requestCode} chờ duyệt`,
          message: `${target.name} đăng ký ${hours} giờ tăng ca ngày ${date}.`,
          relatedRequestId: reqId,
        });
      }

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
    if (msg === 'TARGET_NOT_FOUND') {
      return NextResponse.json({ error: 'Không tìm thấy nhân viên.' }, { status: 404 });
    }
    if (msg === 'DIFFERENT_DEPARTMENT') {
      return NextResponse.json(
        { error: 'Chỉ có thể đăng ký tăng ca cho nhân viên trong cùng phòng ban.' },
        { status: 403 }
      );
    }
    if (msg.startsWith('OT_LIMIT:')) {
      const used = msg.split(':')[1];
      return NextResponse.json(
        { error: `Vượt định mức tăng ca tháng (40h). Đã đăng ký ${used}h trong tháng này.` },
        { status: 400 }
      );
    }
    console.error('Create overtime error:', err);
    return NextResponse.json({ error: 'Không thể tạo đơn tăng ca.' }, { status: 500 });
  }
}
