'use client';

import React, { useEffect, useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useUserRole } from '@/context/UserRoleContext';
import { EmployeeDashboardStub } from './EmployeeDashboardStub';
import { ManagerDashboardStub } from './ManagerDashboardStub';
import { HRDashboardStub } from './HRDashboardStub';
import { AdminDashboardStub } from './AdminDashboardStub';
import { HrmRequestDTO } from '@/types/user';

export interface DashboardPayload {
  role: string;
  employeeStats: {
    annualLeaveTotal: number;
    annualLeaveUsed: number;
    pendingAnnualLeaveDays: number;
    remainingLeaveDays: number;
    otHoursThisMonth: number;
    monthlyOtLimit: number;
    pendingRequestsCount: number;
    approvalRate: number;
    approvedCount: number;
    decidedCount: number;
  };
  recentRequests: HrmRequestDTO[];
  managerStats?: {
    pendingCount: number;
    teamOutToday: number;
    teamOtHours: number;
    teamSize: number;
    approvedTotal: number;
  };
  pendingQueue?: HrmRequestDTO[];
  hrStats?: {
    totalEmployees: number;
    absentToday: number;
    companyOtHours: number;
    pendingHrCount: number;
  };
  departmentBreakdown?: {
    department: string;
    employees: number;
    onLeaveToday: number;
    otHours: number;
    utilization: number;
  }[];
  adminStats?: {
    activeUsers: number;
    activeWorkflows: number;
    pendingAdminCount: number;
    totalRequests: number;
  };
  workflows?: {
    id: number;
    code: string;
    name: string;
    request_type: string;
    chain: string[];
    description: string;
  }[];
}

export function RoleDashboardPreview() {
  const { currentRole, refreshKey } = useUserRole();
  const { t } = useLanguage();
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);

  const loadDashboard = async () => {
    try {
      const res = await fetch('/api/dashboard', { cache: 'no-store' });
      if (res.ok) {
        setData(await res.json());
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, [currentRole, refreshKey]);

  if (loading && !data) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900">
        Đang tải dữ liệu Dashboard từ SQL Server...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            {t(`roles.${currentRole}`)} Dashboard
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Dữ liệu trực tiếp từ SQL Server (`HRM_LeaveOvertime`)
          </p>
        </div>
      </div>

      {currentRole === 'employee' && data && <EmployeeDashboardStub data={data} />}
      {currentRole === 'manager' && data && (
        <ManagerDashboardStub data={data} onRefresh={loadDashboard} />
      )}
      {currentRole === 'hr' && data && <HRDashboardStub data={data} />}
      {currentRole === 'admin' && data && <AdminDashboardStub data={data} />}
    </div>
  );
}
