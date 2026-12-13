'use client';

import React, { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useUserRole } from '@/context/UserRoleContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { CheckSquare, Users, Clock, TrendingUp, Check, X, AlertTriangle } from 'lucide-react';
import type { DashboardPayload } from './RoleDashboardPreview';

export function ManagerDashboardStub({
  data,
  onRefresh,
}: {
  data: DashboardPayload;
  onRefresh: () => Promise<void>;
}) {
  const { t } = useLanguage();
  const { currentUser, triggerRefresh, setActiveNav } = useUserRole();
  const [busyId, setBusyId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState('');

  const mgrStats = data.managerStats || {
    pendingCount: 0,
    teamOutToday: 0,
    teamOtHours: 0,
    teamSize: 0,
    approvedTotal: 0,
  };
  const pendingItems = data.pendingQueue || [];

  const handleAction = async (id: number, action: 'approve' | 'reject') => {
    let comment = '';
    if (action === 'reject') {
      const input = window.prompt('Nhập lý do từ chối đơn:');
      if (!input || !input.trim()) return;
      comment = input.trim();
    }
    setBusyId(id);
    setFeedback('');
    try {
      const res = await fetch(`/api/approvals/${id}/decision`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, comment }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback(json.error || 'Không thể xử lý đơn.');
      } else {
        setFeedback(
          action === 'approve' ? 'Đã phê duyệt đơn thành công.' : 'Đã từ chối đơn.'
        );
        await onRefresh();
        triggerRefresh();
      }
    } finally {
      setBusyId(null);
    }
  };

  if (!currentUser) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl bg-gradient-to-r from-blue-700 via-indigo-700 to-slate-900 p-6 text-white shadow-lg shadow-blue-500/10">
        <div>
          <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-md mb-2">
            Vai trò: {t('roles.manager')} • {currentUser.department}
          </span>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
            {t('dashboard.welcome')}, {currentUser.name}!
          </h2>
          <p className="text-sm text-blue-100 mt-1 max-w-xl">
            Bạn có{' '}
            <span className="font-semibold text-amber-300">{pendingItems.length} đơn</span> cần
            thẩm định cấp Trưởng phòng.
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <Button
            variant="outline"
            onClick={() => setActiveNav('overtime-team')}
            className="border-white/40 bg-white/10 text-white hover:bg-white/20"
          >
            Đăng ký OT cho nhóm
          </Button>
          <Button
            variant="primary"
            onClick={() => setActiveNav('approvals')}
            className="bg-white text-blue-700 hover:bg-blue-50"
          >
            Hàng đợi & Lịch sử
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-amber-200/80 dark:border-amber-900/60">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('dashboard.mgrPendingApprovals')}
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
              <CheckSquare className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {pendingItems.length} <span className="text-sm font-normal text-slate-500">đơn</span>
            </div>
            <p className="text-xs text-amber-600 dark:text-amber-400 mt-2 font-medium">
              Đang chờ duyệt cấp 1
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('dashboard.mgrTeamMembersOut')}
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <Users className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {mgrStats.teamOutToday}{' '}
              <span className="text-sm font-normal text-slate-500">/ {mgrStats.teamSize} NV</span>
            </div>
            <p className="text-xs text-slate-500 mt-2">Phòng {currentUser.department}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('dashboard.mgrTeamTotalOt')}
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <Clock className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {mgrStats.teamOtHours.toFixed(1)}{' '}
              <span className="text-sm font-normal text-slate-500">giờ</span>
            </div>
            <p className="text-xs text-emerald-600 mt-2 flex items-center gap-1">
              <TrendingUp className="h-3 w-3" />
              <span>Đã duyệt trong tháng</span>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('dashboard.mgrApprovalRate')}
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <TrendingUp className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {mgrStats.approvedTotal}{' '}
              <span className="text-sm font-normal text-slate-500">đơn</span>
            </div>
            <p className="text-xs text-slate-500 mt-2">Đã chuyển tiếp lên HR</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>{t('dashboard.mgrPendingQueueTitle')}</CardTitle>
            <CardDescription>
              Duyệt nhanh 1-click hoặc kiểm tra cảnh báo trùng lịch trước khi chuyển cấp HR
            </CardDescription>
          </div>
          <Badge variant="warning">{pendingItems.length} đang chờ</Badge>
        </CardHeader>
        <CardContent>
          {feedback && (
            <div className="mb-3 rounded-lg bg-blue-50 px-3 py-2 text-xs text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
              {feedback}
            </div>
          )}
          {pendingItems.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              Không còn đơn nào chờ Trưởng phòng phê duyệt.
            </div>
          ) : (
            <div className="space-y-3">
              {pendingItems.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-slate-200/90 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 transition-all shadow-sm"
                >
                  <div className="flex items-start gap-3">
                    <Avatar src={item.avatar || undefined} name={item.userName} size="md" />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-xs text-slate-900 dark:text-white">
                          {item.userName}
                        </span>
                        <Badge variant="outline" size="sm">
                          {item.employeeCode}
                        </Badge>
                        <Badge variant="primary" size="sm">
                          {item.type === 'leave'
                            ? `Nghỉ phép (${item.daysCount} ngày)`
                            : `Tăng ca (${item.hoursCount}h)`}
                        </Badge>
                        <span className="text-[11px] text-slate-400">#{item.requestCode}</span>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                        <span className="font-medium text-slate-700 dark:text-slate-200">
                          {item.startDate}
                          {item.endDate !== item.startDate ? ` → ${item.endDate}` : ''}
                        </span>{' '}
                        — Lý do: &quot;{item.reason}&quot;
                      </p>

                      {item.overlapWarning && (
                        <div className="mt-2 flex items-center gap-1.5 text-[11px] text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                          <span>{item.overlapWarning}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busyId === item.id}
                      onClick={() => handleAction(item.id, 'reject')}
                      className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-950/40"
                    >
                      <X className="h-3.5 w-3.5 mr-1" />
                      {t('dashboard.mgrReject')}
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={busyId === item.id}
                      onClick={() => handleAction(item.id, 'approve')}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white"
                    >
                      <Check className="h-3.5 w-3.5 mr-1" />
                      {t('dashboard.mgrQuickApprove')}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
