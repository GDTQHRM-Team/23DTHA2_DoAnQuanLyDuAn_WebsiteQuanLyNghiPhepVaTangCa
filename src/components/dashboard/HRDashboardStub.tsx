'use client';

import React from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useUserRole } from '@/context/UserRoleContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Users, CalendarOff, Clock, ShieldAlert, Building2, FileSpreadsheet } from 'lucide-react';
import type { DashboardPayload } from './RoleDashboardPreview';

export function HRDashboardStub({ data }: { data: DashboardPayload }) {
  const { t } = useLanguage();
  const { currentUser, setActiveNav } = useUserRole();

  const hrStats = data.hrStats || {
    totalEmployees: 0,
    absentToday: 0,
    companyOtHours: 0,
    pendingHrCount: 0,
  };
  const departmentData = data.departmentBreakdown || [];

  const exportCsv = () => {
    const header = 'Phong ban,Tong nhan su,Nghi hom nay,Tong gio OT,Ty le dung phep (%)\n';
    const rows = departmentData
      .map(
        (d) =>
          `"${d.department}",${d.employees},${d.onLeaveToday},${d.otHours},${d.utilization}`
      )
      .join('\n');
    const blob = new Blob(['\uFEFF' + header + rows], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bao-cao-phep-ot-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!currentUser) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl bg-gradient-to-r from-purple-700 via-indigo-700 to-blue-800 p-6 text-white shadow-lg">
        <div>
          <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-md mb-2">
            Vai trò: {t('roles.hr')} • {currentUser.department}
          </span>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
            {t('dashboard.welcome')}, {currentUser.name}!
          </h2>
          <p className="text-sm text-purple-100 mt-1 max-w-xl">
            Tổng hợp tình hình nghỉ phép, giờ tăng ca và hàng đợi thẩm định cấp Nhân sự (HR).
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            onClick={exportCsv}
            className="border-white/40 bg-white/10 text-white hover:bg-white/20"
          >
            <FileSpreadsheet className="h-4 w-4 mr-1.5" />
            Xuất báo cáo CSV
          </Button>
          <Button
            variant="primary"
            onClick={() => setActiveNav('approvals')}
            className="bg-white text-purple-700 hover:bg-purple-50"
          >
            Duyệt đơn ({hrStats.pendingHrCount})
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('dashboard.hrTotalEmployees')}
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <Users className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {hrStats.totalEmployees}{' '}
              <span className="text-sm font-normal text-slate-500">nhân sự</span>
            </div>
            <p className="text-xs text-emerald-600 mt-2">Đang hoạt động trên hệ thống</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('dashboard.hrPendingLeaveToday')}
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <CalendarOff className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {hrStats.absentToday}{' '}
              <span className="text-sm font-normal text-slate-500">người</span>
            </div>
            <p className="text-xs text-slate-500 mt-2">Đã duyệt nghỉ hôm nay</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('dashboard.hrCompanyOtHours')}
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400">
              <Clock className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {hrStats.companyOtHours.toFixed(1)}{' '}
              <span className="text-sm font-normal text-slate-500">giờ</span>
            </div>
            <p className="text-xs text-slate-500 mt-2">OT đã duyệt trong tháng</p>
          </CardContent>
        </Card>

        <Card className="border-rose-200/80 dark:border-rose-900/60">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('dashboard.hrApprovalExceptions')}
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
              <ShieldAlert className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {hrStats.pendingHrCount}{' '}
              <span className="text-sm font-normal text-slate-500">đơn chờ HR</span>
            </div>
            <p className="text-xs text-rose-600 mt-2 font-medium">
              Đang ở bước Cấp 2 (HR)
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-purple-600" />
              <span>{t('dashboard.hrDepartmentOverviewTitle')}</span>
            </CardTitle>
            <CardDescription>
              Thống kê thực tế theo phòng ban từ SQL Server
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200/80 bg-slate-50/70 text-slate-500 dark:border-slate-800 dark:bg-slate-800/40">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Phòng ban</th>
                  <th className="py-2.5 px-3 font-semibold text-center">Tổng nhân sự</th>
                  <th className="py-2.5 px-3 font-semibold text-center">Nghỉ hôm nay</th>
                  <th className="py-2.5 px-3 font-semibold text-center">Tổng giờ OT</th>
                  <th className="py-2.5 px-3 font-semibold">Tỷ lệ dùng phép năm</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {departmentData.map((d) => (
                  <tr key={d.department} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-3 font-medium text-slate-900 dark:text-white">
                      {d.department}
                    </td>
                    <td className="py-3 px-3 text-center tabular-nums text-slate-600 dark:text-slate-300">
                      {d.employees}
                    </td>
                    <td className="py-3 px-3 text-center tabular-nums">
                      {d.onLeaveToday > 0 ? (
                        <Badge variant="warning">{d.onLeaveToday}</Badge>
                      ) : (
                        <span className="text-slate-400">0</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-center tabular-nums font-medium text-slate-700 dark:text-slate-200">
                      {d.otHours.toFixed(1)}h
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-32 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-blue-600 rounded-full"
                            style={{ width: `${Math.min(100, d.utilization)}%` }}
                          />
                        </div>
                        <span className="text-xs text-slate-500 tabular-nums">
                          {d.utilization}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
