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
    .input('role', sql.NVarChar(20), auth.user.role)
    .input('userId', sql.Int, auth.user.id)
    .input('deptId', sql.Int, auth.user.departmentId);

  const deptFilter = auth.user.role === 'manager' ? `AND u.department_id = @deptId` : '';

  const res = await req.query(`
    SELECT
      r.*,
      u.name AS user_name,
      u.employee_code,
      u.avatar,
      d.name AS department_name,
      cb.name AS created_by_name,
      CAST(u.annual_leave_total - u.annual_leave_used AS FLOAT) AS requester_remaining_leave,
      (
        SELECT TOP 1
          N'Cảnh báo trùng lịch: ' + ou.name + N' cùng phòng ban cũng nghỉ (' +
          CONVERT(NVARCHAR(10), o.start_date, 23) + N' đến ' + CONVERT(NVARCHAR(10), o.end_date, 23) + N')'
        FROM dbo.Requests o
        JOIN dbo.Users ou ON ou.id = o.user_id
        WHERE o.id <> r.id
          AND o.type = 'leave'
          AND r.type = 'leave'
          AND o.status IN ('pending', 'approved')
          AND ou.department_id = u.department_id
          AND o.start_date <= r.end_date
          AND o.end_date >= r.start_date
      ) AS overlap_warning
    FROM dbo.Requests r
    JOIN dbo.ApprovalSteps s ON s.request_id = r.id AND s.step_order = r.current_step
    JOIN dbo.Users u ON u.id = r.user_id
    JOIN dbo.Departments d ON d.id = u.department_id
    JOIN dbo.Users cb ON cb.id = r.created_by_id
    WHERE r.status = 'pending'
      AND s.status = 'pending'
      AND s.approver_role = @role
      AND r.user_id <> @userId
      ${deptFilter}
    ORDER BY r.created_at ASC, r.id ASC;
  `);

  const items = await hydrateRequests(res.recordset, true);
  return NextResponse.json({ items });
}
