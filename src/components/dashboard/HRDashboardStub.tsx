'use client';

import React from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useUserRole } from '@/context/UserRoleContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  Users,
  CalendarOff,
  Clock,
  ShieldAlert,
  Building2,
  FileSpreadsheet,
} from 'lucide-react';

export function HRDashboardStub() {
  const { t } = useLanguage();
  const { currentUser } = useUserRole();

  const departmentData = [
    { dept: 'Kỹ thuật phần mềm', employees: 54, onLeave: 2, otHours: 142.5, utilization: 68 },
    { dept: 'Kinh doanh & Phát triển', employees: 38, onLeave: 3, otHours: 76.0, utilization: 82 },
    { dept: 'Sản phẩm & UI/UX', employees: 22, onLeave: 1, otHours: 44.0, utilization: 59 },
    { dept: 'Marketing & Truyền thông', employees: 18, onLeave: 0, otHours: 32.5, utilization: 45 },
    { dept: 'Nhân sự & Vận hành', employees: 16, onLeave: 0, otHours: 17.0, utilization: 50 },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl bg-gradient-to-r from-purple-700 via-indigo-700 to-blue-800 p-6 text-white shadow-lg">
        <div>
          <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-md mb-2">
            Vai trò: {t('roles.hr')} • {currentUser.department}
          </span>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
            {t('dashboard.welcome')}, {currentUser.name}!
          </h2>
          <p className="text-sm text-purple-100 mt-1 max-w-xl">
            Bảng điều khiển quản trị nhân sự, tỷ lệ sử dụng phép và tuân thủ định mức tăng ca toàn doanh nghiệp.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="outline" className="border-white/40 bg-white/10 text-white hover:bg-white/20">
            <FileSpreadsheet className="h-4 w-4 mr-1.5" />
            Xuất báo cáo tháng
          </Button>
        </div>
      </div>

      {/* 4 HR KPI Cards */}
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
              148 <span className="text-sm font-normal text-slate-500">nhân sự</span>
            </div>
            <p className="text-xs text-emerald-600 mt-2">
              +4 nhân sự mới trong tháng
            </p>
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
              6 <span className="text-sm font-normal text-slate-500">người (4.0%)</span>
            </div>
            <p className="text-xs text-slate-500 mt-2">
              4 phép năm, 2 nghỉ ốm
            </p>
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
              312.0 <span className="text-sm font-normal text-slate-500">giờ</span>
            </div>
            <p className="text-xs text-slate-500 mt-2">
              Trung bình 2.1h/nhân sự
            </p>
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
              5 <span className="text-sm font-normal text-slate-500">đơn chờ HR</span>
            </div>
            <p className="text-xs text-rose-600 mt-2 font-medium">
              2 đơn nghỉ &gt;3 ngày
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Department Breakdown Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-purple-600" />
              <span>{t('dashboard.hrDepartmentOverviewTitle')}</span>
            </CardTitle>
            <CardDescription>
              Theo dõi phân bổ nhân sự, ngày phép và giờ tăng ca giữa các phòng ban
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
                  <tr key={d.dept} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-3 font-medium text-slate-900 dark:text-white">
                      {d.dept}
                    </td>
                    <td className="py-3 px-3 text-center tabular-nums text-slate-600 dark:text-slate-300">
                      {d.employees}
                    </td>
                    <td className="py-3 px-3 text-center tabular-nums">
                      {d.onLeave > 0 ? (
                        <Badge variant="warning">{d.onLeave}</Badge>
                      ) : (
                        <span className="text-slate-400">0</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-center tabular-nums font-medium text-slate-700 dark:text-slate-200">
                      {d.otHours}h
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-32 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-blue-600 rounded-full"
                            style={{ width: `${d.utilization}%` }}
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
