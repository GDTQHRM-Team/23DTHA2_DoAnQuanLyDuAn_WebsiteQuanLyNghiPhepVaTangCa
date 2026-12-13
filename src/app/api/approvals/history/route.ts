import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { getPool, getSqlModule } from '@/lib/db';
import { hydrateRequests } from '@/lib/requests-query';

export async function GET() {
  const auth = await requireRole(['manager', 'hr', 'admin']);
  if (auth.error) return auth.error;

  const sql = getSqlModule();
  const pool = await getPool();

  const req = pool
    .request()
    .input('userId', sql.Int, auth.user.id)
    .input('deptId', sql.Int, auth.user.departmentId);

  const scopeFilter =
    auth.user.role === 'manager'
      ? `WHERE u.department_id = @deptId`
      : '';

  const res = await req.query(`
    SELECT TOP 50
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
    ${scopeFilter}
    ORDER BY r.updated_at DESC, r.id DESC;
  `);

  const items = await hydrateRequests(res.recordset, true);
  return NextResponse.json({ items });
}
