import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { getPool, getSqlModule } from '@/lib/db';
import { hydrateRequests } from '@/lib/requests-query';

export async function GET(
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

  const sql = getSqlModule();
  const pool = await getPool();
  const res = await pool
    .request()
    .input('id', sql.Int, requestId)
    .query(`
      SELECT
        r.*,
        u.name AS user_name,
        u.employee_code,
        u.avatar,
        u.department_id,
        d.name AS department_name,
        cb.name AS created_by_name
      FROM dbo.Requests r
      JOIN dbo.Users u ON u.id = r.user_id
      JOIN dbo.Departments d ON d.id = u.department_id
      JOIN dbo.Users cb ON cb.id = r.created_by_id
      WHERE r.id = @id;
    `);

  const row = res.recordset[0];
  if (!row) {
    return NextResponse.json({ error: 'Không tìm thấy đơn.' }, { status: 404 });
  }

  const isOwner = Number(row.user_id) === auth.user.id || Number(row.created_by_id) === auth.user.id;
  const isManagerOfDept =
    auth.user.role === 'manager' && Number(row.department_id) === auth.user.departmentId;
  const isHrOrAdmin = auth.user.role === 'hr' || auth.user.role === 'admin';

  if (!isOwner && !isManagerOfDept && !isHrOrAdmin) {
    return NextResponse.json({ error: 'Bạn không có quyền xem đơn này.' }, { status: 403 });
  }

  const items = await hydrateRequests([row], true);
  return NextResponse.json({ item: items[0] });
}
