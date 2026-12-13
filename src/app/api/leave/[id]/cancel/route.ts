import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { withTransaction } from '@/lib/db';

export async function PATCH(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const requestId = Number(id);
  if (!Number.isInteger(requestId) || requestId <= 0) {
    return NextResponse.json({ error: 'ID đơn không hợp lệ.' }, { status: 400 });
  }

  try {
    await withTransaction(async (tx, sql) => {
      const checkRes = await new sql.Request(tx)
        .input('id', sql.Int, requestId)
        .query(`SELECT id, user_id, type, status FROM dbo.Requests WHERE id = @id;`);

      const row = checkRes.recordset[0];
      if (!row || row.type !== 'leave') {
        throw new Error('NOT_FOUND');
      }
      if (Number(row.user_id) !== auth.user.id) {
        throw new Error('FORBIDDEN');
      }
      if (row.status !== 'pending') {
        throw new Error('NOT_PENDING');
      }

      await new sql.Request(tx)
        .input('id', sql.Int, requestId)
        .query(`
          UPDATE dbo.Requests
          SET status = 'cancelled', updated_at = SYSDATETIME()
          WHERE id = @id;
        `);

      await new sql.Request(tx)
        .input('id', sql.Int, requestId)
        .query(`
          UPDATE dbo.ApprovalSteps
          SET status = 'skipped'
          WHERE request_id = @id AND status IN ('pending', 'waiting');
        `);

      await new sql.Request(tx)
        .input('request_id', sql.Int, requestId)
        .input('actor_id', sql.Int, auth.user.id)
        .input('actor_role', sql.NVarChar(20), auth.user.role)
        .query(`
          INSERT INTO dbo.ApprovalHistory (request_id, actor_id, actor_role, action, step_order, comment)
          VALUES (@request_id, @actor_id, @actor_role, 'cancelled', NULL, N'Nhân viên tự huỷ đơn đang chờ duyệt');
        `);
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = (err as Error).message;
    if (msg === 'NOT_FOUND') return NextResponse.json({ error: 'Không tìm thấy đơn nghỉ phép.' }, { status: 404 });
    if (msg === 'FORBIDDEN') return NextResponse.json({ error: 'Bạn chỉ có thể huỷ đơn của chính mình.' }, { status: 403 });
    if (msg === 'NOT_PENDING') return NextResponse.json({ error: 'Chỉ có thể huỷ đơn đang ở trạng thái chờ duyệt.' }, { status: 400 });
    console.error('Cancel leave error:', err);
    return NextResponse.json({ error: 'Không thể huỷ đơn nghỉ phép.' }, { status: 500 });
  }
}
