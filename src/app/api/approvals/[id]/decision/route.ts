import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { withTransaction } from '@/lib/db';
import { createNotification, notifyApproverRole } from '@/lib/notifications';
import { ROLE_LABEL_VI } from '@/lib/workflow';
import { UserRole } from '@/types/user';

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(['manager', 'hr', 'admin']);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const requestId = Number(id);
  if (!Number.isInteger(requestId) || requestId <= 0) {
    return NextResponse.json({ error: 'ID đơn không hợp lệ.' }, { status: 400 });
  }

  try {
    const body = await req.json();
    const action = String(body.action || '').trim();
    const comment = String(body.comment || '').trim();

    if (action !== 'approve' && action !== 'reject') {
      return NextResponse.json({ error: 'Hành động phải là approve hoặc reject.' }, { status: 400 });
    }
    if (action === 'reject' && !comment) {
      return NextResponse.json({ error: 'Vui lòng nhập lý do khi từ chối đơn.' }, { status: 400 });
    }

    const result = await withTransaction(async (tx, sql) => {
      const reqRes = await new sql.Request(tx)
        .input('id', sql.Int, requestId)
        .query(`
          SELECT
            r.id, r.request_code, r.user_id, r.type, r.leave_type,
            CAST(r.days_count AS FLOAT) AS days_count,
            CAST(r.hours_count AS FLOAT) AS hours_count,
            r.status, r.current_step, r.total_steps,
            u.name AS requester_name, u.department_id,
            CAST(u.annual_leave_total AS FLOAT) AS annual_leave_total,
            CAST(u.annual_leave_used AS FLOAT) AS annual_leave_used
          FROM dbo.Requests r
          JOIN dbo.Users u ON u.id = r.user_id
          WHERE r.id = @id;
        `);

      const reqRow = reqRes.recordset[0];
      if (!reqRow) throw new Error('NOT_FOUND');
      if (reqRow.status !== 'pending') throw new Error('ALREADY_DECIDED');
      if (Number(reqRow.user_id) === auth.user.id) throw new Error('SELF_APPROVAL');
      if (
        auth.user.role === 'manager' &&
        Number(reqRow.department_id) !== auth.user.departmentId
      ) {
        throw new Error('WRONG_DEPARTMENT');
      }

      const stepRes = await new sql.Request(tx)
        .input('requestId', sql.Int, requestId)
        .input('stepOrder', sql.Int, reqRow.current_step)
        .query(`
          SELECT id, approver_role, status
          FROM dbo.ApprovalSteps
          WHERE request_id = @requestId AND step_order = @stepOrder;
        `);

      const stepRow = stepRes.recordset[0];
      if (!stepRow || stepRow.status !== 'pending' || stepRow.approver_role !== auth.user.role) {
        throw new Error('NOT_YOUR_STEP');
      }

      const stepComment =
        comment ||
        (action === 'approve'
          ? `${ROLE_LABEL_VI[auth.user.role]} đã phê duyệt cấp ${reqRow.current_step}`
          : `${ROLE_LABEL_VI[auth.user.role]} đã từ chối`);

      // Update current step
      await new sql.Request(tx)
        .input('stepId', sql.Int, stepRow.id)
        .input('approverId', sql.Int, auth.user.id)
        .input('status', sql.NVarChar(20), action === 'approve' ? 'approved' : 'rejected')
        .input('comment', sql.NVarChar(500), stepComment)
        .query(`
          UPDATE dbo.ApprovalSteps
          SET approver_id = @approverId,
              status = @status,
              comment = @comment,
              acted_at = SYSDATETIME()
          WHERE id = @stepId;
        `);

      // Log into ApprovalHistory
      await new sql.Request(tx)
        .input('request_id', sql.Int, requestId)
        .input('actor_id', sql.Int, auth.user.id)
        .input('actor_role', sql.NVarChar(20), auth.user.role)
        .input('action', sql.NVarChar(20), action === 'approve' ? 'approved' : 'rejected')
        .input('step_order', sql.Int, reqRow.current_step)
        .input('comment', sql.NVarChar(500), stepComment)
        .query(`
          INSERT INTO dbo.ApprovalHistory (request_id, actor_id, actor_role, action, step_order, comment)
          VALUES (@request_id, @actor_id, @actor_role, @action, @step_order, @comment);
        `);

      const notifType = reqRow.type === 'leave' ? 'leave' : 'overtime';

      if (action === 'reject') {
        await new sql.Request(tx)
          .input('id', sql.Int, requestId)
          .query(`
            UPDATE dbo.Requests
            SET status = 'rejected', updated_at = SYSDATETIME()
            WHERE id = @id;
          `);

        await new sql.Request(tx)
          .input('requestId', sql.Int, requestId)
          .query(`
            UPDATE dbo.ApprovalSteps
            SET status = 'skipped'
            WHERE request_id = @requestId AND status = 'waiting';
          `);

        await createNotification(tx, sql, {
          userId: Number(reqRow.user_id),
          type: notifType,
          title: `Đơn #${reqRow.request_code} đã bị từ chối`,
          message: `${auth.user.name} (${ROLE_LABEL_VI[auth.user.role]}) đã từ chối ở cấp ${reqRow.current_step}. Lý do: ${stepComment}`,
          relatedRequestId: requestId,
        });

        return { status: 'rejected', currentStep: Number(reqRow.current_step) };
      }

      // Action === 'approve'
      const currentStep = Number(reqRow.current_step);
      const totalSteps = Number(reqRow.total_steps);

      if (currentStep < totalSteps) {
        const nextStep = currentStep + 1;

        await new sql.Request(tx)
          .input('id', sql.Int, requestId)
          .input('nextStep', sql.Int, nextStep)
          .query(`
            UPDATE dbo.Requests
            SET current_step = @nextStep, updated_at = SYSDATETIME()
            WHERE id = @id;
          `);

        const nextStepRes = await new sql.Request(tx)
          .input('requestId', sql.Int, requestId)
          .input('nextStep', sql.Int, nextStep)
          .query(`
            UPDATE dbo.ApprovalSteps
            SET status = 'pending'
            OUTPUT INSERTED.approver_role
            WHERE request_id = @requestId AND step_order = @nextStep;
          `);

        const nextRole = nextStepRes.recordset[0].approver_role as UserRole;

        await createNotification(tx, sql, {
          userId: Number(reqRow.user_id),
          type: notifType,
          title: `Đơn #${reqRow.request_code} đã qua cấp ${currentStep}/${totalSteps}`,
          message: `${auth.user.name} đã duyệt. Đơn đang chuyển tiếp tới ${ROLE_LABEL_VI[nextRole]}.`,
          relatedRequestId: requestId,
        });

        await notifyApproverRole(tx, sql, {
          role: nextRole,
          departmentId: Number(reqRow.department_id),
          excludeUserId: Number(reqRow.user_id),
          type: 'approval',
          title: `Đơn #${reqRow.request_code} chờ duyệt cấp ${nextStep}`,
          message: `Đơn của ${reqRow.requester_name} đã qua cấp ${currentStep} và đang chờ bạn thẩm định.`,
          relatedRequestId: requestId,
        });

        return { status: 'pending', currentStep: nextStep };
      }

      // Final step approved!
      if (reqRow.type === 'leave' && reqRow.leave_type === 'annual') {
        const remaining =
          Number(reqRow.annual_leave_total) - Number(reqRow.annual_leave_used);
        if (Number(reqRow.days_count) > remaining) {
          throw new Error('INSUFFICIENT_BALANCE_ON_APPROVAL');
        }

        await new sql.Request(tx)
          .input('userId', sql.Int, reqRow.user_id)
          .input('days', sql.Decimal(5, 1), reqRow.days_count)
          .query(`
            UPDATE dbo.Users
            SET annual_leave_used = annual_leave_used + @days
            WHERE id = @userId;
          `);
      }

      await new sql.Request(tx)
        .input('id', sql.Int, requestId)
        .query(`
          UPDATE dbo.Requests
          SET status = 'approved', updated_at = SYSDATETIME()
          WHERE id = @id;
        `);

      await createNotification(tx, sql, {
        userId: Number(reqRow.user_id),
        type: notifType,
        title: `Đơn #${reqRow.request_code} đã được duyệt hoàn tất`,
        message: `${auth.user.name} (${ROLE_LABEL_VI[auth.user.role]}) đã phê duyệt cấp cuối (${totalSteps}/${totalSteps}).`,
        relatedRequestId: requestId,
      });

      return { status: 'approved', currentStep };
    });

    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    const msg = (err as Error).message;
    if (msg === 'NOT_FOUND') return NextResponse.json({ error: 'Không tìm thấy đơn.' }, { status: 404 });
    if (msg === 'ALREADY_DECIDED') return NextResponse.json({ error: 'Đơn này đã được xử lý trước đó.' }, { status: 400 });
    if (msg === 'SELF_APPROVAL') return NextResponse.json({ error: 'Không thể tự duyệt đơn của chính mình.' }, { status: 403 });
    if (msg === 'WRONG_DEPARTMENT') return NextResponse.json({ error: 'Trưởng phòng chỉ duyệt đơn trong phòng ban của mình.' }, { status: 403 });
    if (msg === 'NOT_YOUR_STEP') return NextResponse.json({ error: 'Đơn này chưa đến cấp phê duyệt của bạn.' }, { status: 403 });
    if (msg === 'INSUFFICIENT_BALANCE_ON_APPROVAL') {
      return NextResponse.json(
        { error: 'Nhân viên không còn đủ ngày phép năm để duyệt đơn này.' },
        { status: 400 }
      );
    }
    console.error('Approval decision error:', err);
    return NextResponse.json({ error: 'Không thể xử lý phê duyệt.' }, { status: 500 });
  }
}
