'use client';

import React from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useUserRole } from '@/context/UserRoleContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { CalendarOff, Clock, FileText, PlusCircle, CheckCircle2, AlertCircle } from 'lucide-react';

export function EmployeeDashboardStub() {
  const { t } = useLanguage();
  const { currentUser } = useUserRole();

  const mockRecentRequests = [
    {
      id: 'REQ-1092',
      type: 'Nghỉ phép năm',
      dates: '24/11/2026 - 25/11/2026 (2 ngày)',
      submittedAt: '18/11/2026',
      status: 'pending',
      stage: 'Chờ Trưởng phòng duyệt (Cấp 1)',
    },
    {
      id: 'REQ-1055',
      type: 'Tăng ca dự án Q4',
      dates: '15/11/2026 (18:00 - 21:30, 3.5h)',
      submittedAt: '14/11/2026',
      status: 'approved',
      stage: 'Đã hoàn tất duyệt 2 cấp',
    },
    {
      id: 'REQ-0980',
      type: 'Nghỉ ốm (có giấy viện)',
      dates: '02/11/2026 (1 ngày)',
      submittedAt: '02/11/2026',
      status: 'approved',
      stage: 'HR đã ghi nhận',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Welcome & Quick CTA Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg shadow-blue-500/10">
        <div>
          <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-md mb-2">
            Mã NV: {currentUser.employeeCode} • {currentUser.department}
          </span>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
            {t('dashboard.welcome')}, {currentUser.name}!
          </h2>
          <p className="text-sm text-blue-100 mt-1 max-w-xl">
            {t('dashboard.overviewSubtitle')}
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <Button
            variant="outline"
            className="border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white dark:border-white/30"
          >
            <Clock className="h-4 w-4 mr-1.5" />
            {t('dashboard.empQuickActionOt')}
          </Button>
          <Button
            variant="primary"
            className="bg-white text-blue-700 hover:bg-blue-50 shadow-md font-semibold"
          >
            <PlusCircle className="h-4 w-4 mr-1.5" />
            {t('dashboard.empQuickActionLeave')}
          </Button>
        </div>
      </div>

      {/* 4 Standard HRM Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Leave Balance Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('dashboard.empLeaveBalance')}
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <CalendarOff className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              12.0 <span className="text-sm font-normal text-slate-500">ngày</span>
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
              <span>Đã dùng: 2.0 ngày</span>
              <span>Tổng hạn mức: 14.0</span>
            </div>
            <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full" style={{ width: '85%' }} />
            </div>
          </CardContent>
        </Card>

        {/* Overtime Hours Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('dashboard.empOtHours')}
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <Clock className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              16.5 <span className="text-sm font-normal text-slate-500">giờ</span>
            </div>
            <p className="text-xs text-slate-500 mt-2">
              Giới hạn tháng: 40.0h (còn 23.5h)
            </p>
            <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div className="h-full bg-blue-600 rounded-full" style={{ width: '41%' }} />
            </div>
          </CardContent>
        </Card>

        {/* Pending Requests */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('dashboard.empPendingRequests')}
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
              <AlertCircle className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              1 <span className="text-sm font-normal text-slate-500">đơn</span>
            </div>
            <p className="text-xs text-amber-600 dark:text-amber-400 mt-2 flex items-center gap-1">
              <span>Đang chờ duyệt cấp 1</span>
            </p>
          </CardContent>
        </Card>

        {/* Approved Rate */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Tỷ lệ duyệt thành công
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              100%
            </div>
            <p className="text-xs text-slate-500 mt-2">
              6/6 đơn từ đầu năm
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Requests Data Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>{t('dashboard.empRecentRequestsTitle')}</CardTitle>
            <CardDescription>
              Theo dõi tiến trình phê duyệt nhiều cấp của các đơn bạn đã nộp
            </CardDescription>
          </div>
          <Button variant="ghost" size="sm" className="text-xs text-blue-600">
            {t('common.viewAll')}
          </Button>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200/80 bg-slate-50/70 text-slate-500 dark:border-slate-800 dark:bg-slate-800/40">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Mã đơn</th>
                  <th className="py-2.5 px-3 font-semibold">Loại yêu cầu</th>
                  <th className="py-2.5 px-3 font-semibold">Thời gian</th>
                  <th className="py-2.5 px-3 font-semibold">Ngày gửi</th>
                  <th className="py-2.5 px-3 font-semibold">Tiến độ phê duyệt</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {mockRecentRequests.map((req) => (
                  <tr
                    key={req.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-3 font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
                      {req.id}
                    </td>
                    <td className="py-3 px-3 font-medium text-slate-800 dark:text-slate-200">
                      {req.type}
                    </td>
                    <td className="py-3 px-3 text-slate-600 dark:text-slate-400">
                      {req.dates}
                    </td>
                    <td className="py-3 px-3 text-slate-500 tabular-nums">
                      {req.submittedAt}
                    </td>
                    <td className="py-3 px-3 text-slate-600 dark:text-slate-300">
                      <span className="flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                        {req.stage}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <Badge
                        variant={req.status === 'approved' ? 'success' : 'warning'}
                      >
                        {req.status === 'approved' ? t('common.approved') : t('common.pending')}
                      </Badge>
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
