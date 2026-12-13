'use client';

import React from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useUserRole } from '@/context/UserRoleContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { CalendarOff, Clock, PlusCircle, CheckCircle2, AlertCircle } from 'lucide-react';
import type { DashboardPayload } from './RoleDashboardPreview';

const ROLE_LABEL: Record<string, string> = {
  manager: 'Trưởng phòng',
  hr: 'Nhân sự (HR)',
  admin: 'Giám đốc',
};

const LEAVE_LABEL: Record<string, string> = {
  annual: 'Nghỉ phép năm',
  sick: 'Nghỉ ốm',
  personal: 'Nghỉ việc riêng',
  unpaid: 'Nghỉ không lương',
};

export function EmployeeDashboardStub({ data }: { data: DashboardPayload }) {
  const { t } = useLanguage();
  const { currentUser, setActiveNav } = useUserRole();
  const stats = data.employeeStats;
  const recent = data.recentRequests || [];

  const leavePct =
    stats.annualLeaveTotal > 0
      ? Math.min(100, Math.round((stats.remainingLeaveDays / stats.annualLeaveTotal) * 100))
      : 0;
  const otPct = Math.min(100, Math.round((stats.otHoursThisMonth / stats.monthlyOtLimit) * 100));

  if (!currentUser) return null;

  return (
    <div className="space-y-6">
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
            onClick={() => setActiveNav('overtime-create')}
            className="border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white dark:border-white/30"
          >
            <Clock className="h-4 w-4 mr-1.5" />
            {t('dashboard.empQuickActionOt')}
          </Button>
          <Button
            variant="primary"
            onClick={() => setActiveNav('leave-create')}
            className="bg-white text-blue-700 hover:bg-blue-50 shadow-md font-semibold"
          >
            <PlusCircle className="h-4 w-4 mr-1.5" />
            {t('dashboard.empQuickActionLeave')}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
              {stats.remainingLeaveDays.toFixed(1)}{' '}
              <span className="text-sm font-normal text-slate-500">ngày</span>
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
              <span>Đã dùng: {stats.annualLeaveUsed.toFixed(1)} ngày</span>
              <span>Hạn mức: {stats.annualLeaveTotal.toFixed(1)}</span>
            </div>
            <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${leavePct}%` }} />
            </div>
          </CardContent>
        </Card>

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
              {stats.otHoursThisMonth.toFixed(1)}{' '}
              <span className="text-sm font-normal text-slate-500">giờ</span>
            </div>
            <p className="text-xs text-slate-500 mt-2">
              Giới hạn tháng: {stats.monthlyOtLimit}h (còn{' '}
              {Math.max(0, stats.monthlyOtLimit - stats.otHoursThisMonth).toFixed(1)}h)
            </p>
            <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div className="h-full bg-blue-600 rounded-full" style={{ width: `${otPct}%` }} />
            </div>
          </CardContent>
        </Card>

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
              {stats.pendingRequestsCount}{' '}
              <span className="text-sm font-normal text-slate-500">đơn</span>
            </div>
            <p className="text-xs text-amber-600 dark:text-amber-400 mt-2">
              {stats.pendingAnnualLeaveDays > 0
                ? `Gồm ${stats.pendingAnnualLeaveDays} ngày phép năm chờ duyệt`
                : 'Đang theo dõi quy trình nhiều cấp'}
            </p>
          </CardContent>
        </Card>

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
              {stats.approvalRate}%
            </div>
            <p className="text-xs text-slate-500 mt-2">
              {stats.approvedCount}/{stats.decidedCount} đơn đã quyết định
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>{t('dashboard.empRecentRequestsTitle')}</CardTitle>
            <CardDescription>
              Theo dõi tiến trình phê duyệt nhiều cấp của các đơn bạn đã nộp
            </CardDescription>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setActiveNav('leave-my')}
            className="text-xs text-blue-600"
          >
            {t('common.viewAll')}
          </Button>
        </CardHeader>
        <CardContent>
          {recent.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              {t('dashboard.empNoRequests')}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200/80 bg-slate-50/70 text-slate-500 dark:border-slate-800 dark:bg-slate-800/40">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Mã đơn</th>
                    <th className="py-2.5 px-3 font-semibold">Loại yêu cầu</th>
                    <th className="py-2.5 px-3 font-semibold">Thời gian</th>
                    <th className="py-2.5 px-3 font-semibold">Tiến độ phê duyệt</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {recent.map((req) => (
                    <tr
                      key={req.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3 px-3 font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
                        {req.requestCode}
                      </td>
                      <td className="py-3 px-3 font-medium text-slate-800 dark:text-slate-200">
                        {req.type === 'leave'
                          ? LEAVE_LABEL[req.leaveType || 'annual']
                          : 'Đăng ký tăng ca (OT)'}
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-400">
                        {req.type === 'leave'
                          ? `${req.startDate} → ${req.endDate} (${req.daysCount} ngày)`
                          : `${req.startDate} (${req.hoursCount} giờ)`}
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300">
                        {req.status === 'pending' && req.currentApproverRole
                          ? `Bước ${req.currentStep}/${req.totalSteps}: Chờ ${
                              ROLE_LABEL[req.currentApproverRole] || req.currentApproverRole
                            }`
                          : req.status === 'approved'
                          ? `Hoàn tất ${req.totalSteps}/${req.totalSteps} cấp`
                          : req.status === 'rejected'
                          ? 'Đã bị từ chối'
                          : 'Đã huỷ'}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <Badge
                          variant={
                            req.status === 'approved'
                              ? 'success'
                              : req.status === 'pending'
                              ? 'warning'
                              : req.status === 'rejected'
                              ? 'destructive'
                              : 'default'
                          }
                        >
                          {t(`common.${req.status}`)}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
