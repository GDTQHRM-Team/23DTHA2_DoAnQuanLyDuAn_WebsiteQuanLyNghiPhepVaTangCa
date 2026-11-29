'use client';

import React, { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useUserRole } from '@/context/UserRoleContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import {
  CheckSquare,
  Users,
  Clock,
  TrendingUp,
  Check,
  X,
  AlertTriangle,
  Calendar,
} from 'lucide-react';

export function ManagerDashboardStub() {
  const { t } = useLanguage();
  const { currentUser } = useUserRole();

  const [pendingItems, setPendingItems] = useState([
    {
      id: 'REQ-1092',
      employeeName: 'Nguyễn Văn An',
      employeeCode: 'EMP-1042',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      type: 'Nghỉ phép năm',
      timeframe: '24/11 - 25/11 (2 ngày)',
      reason: 'Việc gia đình tại quê',
      overlapAlert: 'Cảnh báo: Lê Văn Bình cùng team cũng nghỉ ngày 24/11',
    },
    {
      id: 'REQ-1095',
      employeeName: 'Đặng Thảo Vy',
      employeeCode: 'EMP-1088',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
      type: 'Tăng ca (OT)',
      timeframe: '21/11 (18:00 - 21:00, 3h)',
      reason: 'Triển khai bản vá hệ thống core billing',
      overlapAlert: null,
    },
    {
      id: 'REQ-1099',
      employeeName: 'Trịnh Quốc Bảo',
      employeeCode: 'EMP-1102',
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
      type: 'Nghỉ nửa ngày (Chiều)',
      timeframe: '22/11 (13:30 - 17:30, 0.5 ngày)',
      reason: 'Khám sức khỏe định kỳ',
      overlapAlert: null,
    },
  ]);

  const handleAction = (id: string, action: 'approve' | 'reject') => {
    setPendingItems((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl bg-gradient-to-r from-blue-700 via-indigo-700 to-slate-900 p-6 text-white shadow-lg shadow-blue-500/10">
        <div>
          <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-md mb-2">
            Vai trò: {t('roles.manager')} • {currentUser.department}
          </span>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
            {t('dashboard.welcome')}, {currentUser.name}!
          </h2>
          <p className="text-sm text-blue-100 mt-1 max-w-xl">
            Bạn có <span className="font-semibold text-amber-300">{pendingItems.length} đơn</span> cần thẩm định cấp Trưởng phòng.
          </p>
        </div>
      </div>

      {/* 4 Manager KPI Cards */}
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
              Cần xử lý trong ngày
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
              2 <span className="text-sm font-normal text-slate-500">thành viên</span>
            </div>
            <p className="text-xs text-slate-500 mt-2">
              Lê Văn Bình, Phạm Thu Hà
            </p>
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
              48.5 <span className="text-sm font-normal text-slate-500">giờ</span>
            </div>
            <p className="text-xs text-emerald-600 mt-2 flex items-center gap-1">
              <TrendingUp className="h-3 w-3" />
              <span>Trong định mức ngân sách</span>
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
              96.2%
            </div>
            <p className="text-xs text-slate-500 mt-2">
              TB duyệt: 2.4 giờ
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Action-Oriented Pending Approvals Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>{t('dashboard.mgrPendingQueueTitle')}</CardTitle>
            <CardDescription>
              Duyệt nhanh 1-click hoặc xem chi tiết cảnh báo lịch trùng trước khi chuyển cấp HR
            </CardDescription>
          </div>
          <Badge variant="warning">{pendingItems.length} đang chờ</Badge>
        </CardHeader>
        <CardContent>
          {pendingItems.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              🎉 Tuyệt vời! Bạn đã duyệt hết tất cả các đơn trong hàng đợi.
            </div>
          ) : (
            <div className="space-y-3">
              {pendingItems.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-slate-200/90 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 transition-all shadow-sm"
                >
                  <div className="flex items-start gap-3">
                    <Avatar src={item.avatar} name={item.employeeName} size="md" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-xs text-slate-900 dark:text-white">
                          {item.employeeName}
                        </span>
                        <Badge variant="outline" size="sm">
                          {item.employeeCode}
                        </Badge>
                        <Badge variant="primary" size="sm">
                          {item.type}
                        </Badge>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                        <span className="font-medium text-slate-700 dark:text-slate-200">
                          {item.timeframe}
                        </span>{' '}
                        — Lý do: &quot;{item.reason}&quot;
                      </p>

                      {item.overlapAlert && (
                        <div className="mt-2 flex items-center gap-1.5 text-[11px] text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                          <span>{item.overlapAlert}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions buttons */}
                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleAction(item.id, 'reject')}
                      className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-950/40"
                    >
                      <X className="h-3.5 w-3.5 mr-1" />
                      {t('dashboard.mgrReject')}
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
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
