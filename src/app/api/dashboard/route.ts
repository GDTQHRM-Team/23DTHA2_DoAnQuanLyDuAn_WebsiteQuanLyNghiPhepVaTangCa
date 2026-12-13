import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { getPool, getSqlModule } from '@/lib/db';
import { hydrateRequests } from '@/lib/requests-query';

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const sql = getSqlModule();
  const pool = await getPool();
  const user = auth.user;

  // Common user recent requests
  const recentRes = await pool
    .request()
    .input('userId', sql.Int, user.id)
    .query(`
      SELECT TOP 6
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
      WHERE r.user_id = @userId
      ORDER BY r.created_at DESC, r.id DESC;
    `);
  const recentRequests = await hydrateRequests(recentRes.recordset, true);

  // Employee KPIs (computed for every user too)
  const empKpiRes = await pool
    .request()
    .input('userId', sql.Int, user.id)
    .query(`
      SELECT
        ISNULL((
          SELECT CAST(SUM(hours_count) AS FLOAT)
          FROM dbo.Requests
          WHERE user_id = @userId
            AND type = 'overtime'
            AND status = 'approved'
            AND YEAR(start_date) = YEAR(SYSDATETIME())
            AND MONTH(start_date) = MONTH(SYSDATETIME())
        ), 0) AS ot_hours_month,
        (
          SELECT COUNT(*)
          FROM dbo.Requests
          WHERE user_id = @userId AND status = 'pending'
        ) AS my_pending_count,
        (
          SELECT COUNT(*)
          FROM dbo.Requests
          WHERE user_id = @userId AND status = 'approved'
        ) AS my_approved_count,
        (
          SELECT COUNT(*)
          FROM dbo.Requests
          WHERE user_id = @userId AND status IN ('approved', 'rejected')
        ) AS my_decided_count;
    `);

  const empRow = empKpiRes.recordset[0];
  const decided = Number(empRow.my_decided_count || 0);
  const approved = Number(empRow.my_approved_count || 0);

  const employeeStats = {
    annualLeaveTotal: user.annualLeaveTotal,
    annualLeaveUsed: user.annualLeaveUsed,
    pendingAnnualLeaveDays: user.pendingAnnualLeaveDays || 0,
    remainingLeaveDays: user.remainingLeaveDays ?? user.annualLeaveTotal - user.annualLeaveUsed,
    otHoursThisMonth: Number(empRow.ot_hours_month || 0),
    monthlyOtLimit: 40,
    pendingRequestsCount: Number(empRow.my_pending_count || 0),
    approvalRate: decided > 0 ? Math.round((approved / decided) * 100) : 100,
    approvedCount: approved,
    decidedCount: decided,
  };

  if (user.role === 'employee') {
    return NextResponse.json({
      role: user.role,
      employeeStats,
      recentRequests,
    });
  }

  if (user.role === 'manager') {
    const queueRes = await pool
      .request()
      .input('deptId', sql.Int, user.departmentId)
      .input('userId', sql.Int, user.id)
      .query(`
        SELECT
          r.*,
          u.name AS user_name,
          u.employee_code,
          u.avatar,
          d.name AS department_name,
          cb.name AS created_by_name,
          (
            SELECT TOP 1
              N'Cảnh báo trùng lịch: ' + ou.name + N' cùng phòng ban cũng nghỉ (' +
              CONVERT(NVARCHAR(10), o.start_date, 23) + N')'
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
          AND s.approver_role = 'manager'
          AND u.department_id = @deptId
          AND r.user_id <> @userId
        ORDER BY r.created_at ASC;
      `);
    const pendingQueue = await hydrateRequests(queueRes.recordset, true);

    const mgrStatsRes = await pool
      .request()
      .input('deptId', sql.Int, user.departmentId)
      .query(`
        SELECT
          (
            SELECT COUNT(DISTINCT r.user_id)
            FROM dbo.Requests r
            JOIN dbo.Users u ON u.id = r.user_id
            WHERE u.department_id = @deptId
              AND r.type = 'leave'
              AND r.status = 'approved'
              AND CAST(SYSDATETIME() AS DATE) BETWEEN r.start_date AND r.end_date
          ) AS team_out_today,
          ISNULL((
            SELECT CAST(SUM(r.hours_count) AS FLOAT)
            FROM dbo.Requests r
            JOIN dbo.Users u ON u.id = r.user_id
            WHERE u.department_id = @deptId
              AND r.type = 'overtime'
              AND r.status = 'approved'
              AND YEAR(r.start_date) = YEAR(SYSDATETIME())
              AND MONTH(r.start_date) = MONTH(SYSDATETIME())
          ), 0) AS team_ot_hours,
          (
            SELECT COUNT(*)
            FROM dbo.Users
            WHERE department_id = @deptId AND is_active = 1
          ) AS team_size,
          (
            SELECT COUNT(*)
            FROM dbo.ApprovalSteps s
            JOIN dbo.Requests r ON r.id = s.request_id
            JOIN dbo.Users u ON u.id = r.user_id
            WHERE u.department_id = @deptId AND s.approver_role = 'manager' AND s.status = 'approved'
          ) AS mgr_approved_total;
      `);

    return NextResponse.json({
      role: user.role,
      employeeStats,
      recentRequests,
      managerStats: {
        pendingCount: pendingQueue.length,
        teamOutToday: Number(mgrStatsRes.recordset[0]?.team_out_today || 0),
        teamOtHours: Number(mgrStatsRes.recordset[0]?.team_ot_hours || 0),
        teamSize: Number(mgrStatsRes.recordset[0]?.team_size || 0),
        approvedTotal: Number(mgrStatsRes.recordset[0]?.mgr_approved_total || 0),
      },
      pendingQueue,
    });
  }

  if (user.role === 'hr') {
    const hrStatsRes = await pool.request().query(`
      SELECT
        (SELECT COUNT(*) FROM dbo.Users WHERE is_active = 1) AS total_employees,
        (
          SELECT COUNT(DISTINCT user_id)
          FROM dbo.Requests
          WHERE type = 'leave' AND status = 'approved'
            AND CAST(SYSDATETIME() AS DATE) BETWEEN start_date AND end_date
        ) AS absent_today,
        ISNULL((
          SELECT CAST(SUM(hours_count) AS FLOAT)
          FROM dbo.Requests
          WHERE type = 'overtime' AND status = 'approved'
            AND YEAR(start_date) = YEAR(SYSDATETIME())
            AND MONTH(start_date) = MONTH(SYSDATETIME())
        ), 0) AS company_ot_hours,
        (
          SELECT COUNT(*)
          FROM dbo.Requests r
          JOIN dbo.ApprovalSteps s ON s.request_id = r.id AND s.step_order = r.current_step
          WHERE r.status = 'pending' AND s.status = 'pending' AND s.approver_role = 'hr'
        ) AS pending_hr_count;
    `);

    const deptRes = await pool.request().query(`
      SELECT
        d.name AS department,
        COUNT(u.id) AS employees,
        ISNULL((
          SELECT COUNT(DISTINCT r.user_id)
          FROM dbo.Requests r
          JOIN dbo.Users u2 ON u2.id = r.user_id
          WHERE u2.department_id = d.id
            AND r.type = 'leave'
            AND r.status = 'approved'
            AND CAST(SYSDATETIME() AS DATE) BETWEEN r.start_date AND r.end_date
        ), 0) AS on_leave_today,
        ISNULL((
          SELECT CAST(SUM(r.hours_count) AS FLOAT)
          FROM dbo.Requests r
          JOIN dbo.Users u2 ON u2.id = r.user_id
          WHERE u2.department_id = d.id
            AND r.type = 'overtime'
            AND r.status = 'approved'
        ), 0) AS ot_hours,
        CASE
          WHEN SUM(u.annual_leave_total) > 0
          THEN CAST(ROUND((SUM(u.annual_leave_used) * 100.0) / SUM(u.annual_leave_total), 0) AS INT)
          ELSE 0
        END AS utilization
      FROM dbo.Departments d
      LEFT JOIN dbo.Users u ON u.department_id = d.id AND u.is_active = 1
      GROUP BY d.id, d.name
      ORDER BY employees DESC;
    `);

    const hrRow = hrStatsRes.recordset[0];
    return NextResponse.json({
      role: user.role,
      employeeStats,
      recentRequests,
      hrStats: {
        totalEmployees: Number(hrRow.total_employees || 0),
        absentToday: Number(hrRow.absent_today || 0),
        companyOtHours: Number(hrRow.company_ot_hours || 0),
        pendingHrCount: Number(hrRow.pending_hr_count || 0),
      },
      departmentBreakdown: deptRes.recordset.map((d: Record<string, unknown>) => ({
        department: String(d.department),
        employees: Number(d.employees),
        onLeaveToday: Number(d.on_leave_today),
        otHours: Number(d.ot_hours),
        utilization: Number(d.utilization),
      })),
    });
  }

  // Admin
  const adminRes = await pool.request().query(`
    SELECT
      (SELECT COUNT(*) FROM dbo.Users WHERE is_active = 1) AS active_users,
      (SELECT COUNT(*) FROM dbo.WorkflowRules WHERE is_active = 1) AS active_workflows,
      (
        SELECT COUNT(*)
        FROM dbo.Requests r
        JOIN dbo.ApprovalSteps s ON s.request_id = r.id AND s.step_order = r.current_step
        WHERE r.status = 'pending' AND s.status = 'pending' AND s.approver_role = 'admin'
      ) AS pending_admin_count,
      (SELECT COUNT(*) FROM dbo.Requests) AS total_requests;
  `);

  const workflowsRes = await pool.request().query(`
    SELECT id, code, name, request_type, CAST(min_threshold AS FLOAT) AS min_threshold,
           CAST(max_threshold AS FLOAT) AS max_threshold, chain_json, description, is_active
    FROM dbo.WorkflowRules
    ORDER BY id ASC;
  `);

  const roleStatsRes = await pool.request().query(`
    SELECT role, COUNT(*) AS count
    FROM dbo.Users
    WHERE is_active = 1
    GROUP BY role;
  `);

  const admRow = adminRes.recordset[0];
  return NextResponse.json({
    role: user.role,
    employeeStats,
    recentRequests,
    adminStats: {
      activeUsers: Number(admRow.active_users || 0),
      activeWorkflows: Number(admRow.active_workflows || 0),
      pendingAdminCount: Number(admRow.pending_admin_count || 0),
      totalRequests: Number(admRow.total_requests || 0),
    },
    workflows: workflowsRes.recordset.map((w: Record<string, unknown>) => ({
      ...w,
      chain: JSON.parse(String(w.chain_json)) as string[],
    })),
    roleDistribution: roleStatsRes.recordset,
  });
}
