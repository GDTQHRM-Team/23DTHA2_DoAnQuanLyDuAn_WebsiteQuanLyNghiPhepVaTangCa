import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { getPool, getSqlModule } from '@/lib/db';

export async function GET() {
  const auth = await requireRole(['manager', 'hr', 'admin']);
  if (auth.error) return auth.error;

  const sql = getSqlModule();
  const pool = await getPool();
  const req = pool.request().input('deptId', sql.Int, auth.user.departmentId);

  const filter =
    auth.user.role === 'manager' ? `WHERE u.department_id = @deptId AND u.is_active = 1` : `WHERE u.is_active = 1`;

  const res = await req.query(`
    SELECT
      u.id,
      u.employee_code,
      u.name,
      u.email,
      u.role,
      u.department_id,
      d.name AS department_name,
      u.position,
      CAST(u.annual_leave_total AS FLOAT) AS annual_leave_total,
      CAST(u.annual_leave_used AS FLOAT) AS annual_leave_used
    FROM dbo.Users u
    JOIN dbo.Departments d ON d.id = u.department_id
    ${filter}
    ORDER BY u.name ASC;
  `);

  return NextResponse.json({ items: res.recordset });
}
