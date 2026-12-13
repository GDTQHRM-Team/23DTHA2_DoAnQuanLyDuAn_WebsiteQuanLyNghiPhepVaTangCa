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
        .query(`SELECT id, user_id, created_by_id, type, status FROM dbo.Requests WHERE id = @id;`);

      const row = checkRes.recordset[0];
      if (!row || row.type !== 'overtime') {
        throw new Error('NOT_FOUND');
      }
      if (Number(row.user_id) !== auth.user.id && Number(row.created_by_id) !== auth.user.id) {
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
          VALUES (@request_id, @actor_id, @actor_role, 'cancelled', NULL, N'Người tạo tự huỷ đơn tăng ca đang chờ duyệt');
        `);
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = (err as Error).message;
    if (msg === 'NOT_FOUND') return NextResponse.json({ error: 'Không tìm thấy đơn tăng ca.' }, { status: 404 });
    if (msg === 'FORBIDDEN') return NextResponse.json({ error: 'Bạn không có quyền huỷ đơn này.' }, { status: 403 });
    if (msg === 'NOT_PENDING') return NextResponse.json({ error: 'Chỉ có thể huỷ đơn đang chờ duyệt.' }, { status: 400 });
    console.error('Cancel overtime error:', err);
    return NextResponse.json({ error: 'Không thể huỷ đơn tăng ca.' }, { status: 500 });
  }
}
