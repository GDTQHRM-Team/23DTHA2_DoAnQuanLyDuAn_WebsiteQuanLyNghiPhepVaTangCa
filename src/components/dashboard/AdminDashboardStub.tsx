'use client';

import React from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useUserRole } from '@/context/UserRoleContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  ShieldCheck,
  GitBranch,
  Crown,
  Activity,
  Sliders,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';

export function AdminDashboardStub() {
  const { t } = useLanguage();
  const { currentUser } = useUserRole();

  const workflows = [
    {
      name: 'Nghỉ phép thông thường (≤ 2 ngày)',
      steps: ['Nhân viên', 'Trưởng phòng (Level 1)'],
      autoApproved: 'Tự động duyệt sau Level 1',
      active: true,
    },
    {
      name: 'Nghỉ phép dài ngày (≥ 3 ngày)',
      steps: ['Nhân viên', 'Trưởng phòng (Level 1)', 'HR (Level 2)', 'Giám đốc (Level 3)'],
      autoApproved: 'Cần thẩm định 3 cấp đầy đủ',
      active: true,
    },
    {
      name: 'Đăng ký tăng ca tiêu chuẩn (≤ 4 giờ)',
      steps: ['Nhân viên / Trưởng nhóm', 'Trưởng phòng (Level 1)', 'HR đối soát (Level 2)'],
      autoApproved: 'Tính công theo tháng',
      active: true,
    },
    {
      name: 'Tăng ca đặc biệt / Vượt ngưỡng ngân sách',
      steps: ['Trưởng phòng đề xuất', 'HR thẩm tra', 'Ban Giám đốc phê duyệt'],
      autoApproved: 'Bắt buộc cấp Giám đốc',
      active: true,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 text-white shadow-xl border border-slate-800">
        <div>
          <span className="inline-block rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 px-3 py-1 text-xs font-semibold backdrop-blur-md mb-2">
            Vai trò: {t('roles.admin')} • {currentUser.position}
          </span>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
            {t('dashboard.welcome')}, {currentUser.name}!
          </h2>
          <p className="text-sm text-slate-300 mt-1 max-w-xl">
            Bảng điều hành cấp cao: Kiểm soát cấu hình quy trình phê duyệt linh hoạt, tài khoản và phân quyền hệ thống.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="primary" className="bg-blue-600 hover:bg-blue-500 text-white">
            <Sliders className="h-4 w-4 mr-1.5" />
            Cấu hình quy trình mới
          </Button>
        </div>
      </div>

      {/* 4 Admin KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('dashboard.adminActiveUsers')}
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <ShieldCheck className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              152 <span className="text-sm font-normal text-slate-500">tài khoản</span>
            </div>
            <p className="text-xs text-slate-500 mt-2">
              4 vai trò: NV, TP, HR, Admin
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('dashboard.adminWorkflowsActive')}
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <GitBranch className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              4 <span className="text-sm font-normal text-slate-500">quy trình</span>
            </div>
            <p className="text-xs text-emerald-600 mt-2 flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3" />
              <span>Cấu hình linh hoạt (Q1)</span>
            </p>
          </CardContent>
        </Card>

        <Card className="border-amber-200/80 dark:border-amber-900/60">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('dashboard.adminPendingLevel3')}
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
              <Crown className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              2 <span className="text-sm font-normal text-slate-500">đơn chờ GĐ</span>
            </div>
            <p className="text-xs text-amber-600 mt-2 font-medium">
              Đơn nghỉ việc riêng &gt;5 ngày
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('dashboard.adminSystemHealth')}
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <Activity className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              99.98%
            </div>
            <p className="text-xs text-slate-500 mt-2">
              Thời gian phản hồi TB: 68ms
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Multi-Level Approval Workflow Overview */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <GitBranch className="h-4 w-4 text-blue-600" />
              <span>Quy trình phê duyệt nhiều cấp (Cấu hình linh hoạt)</span>
            </CardTitle>
            <CardDescription>
              Minh họa tính năng Q1: Admin có thể thiết lập số cấp phê duyệt động cho từng danh mục
            </CardDescription>
          </div>
          <Badge variant="primary">Quyết định Q1: Linh hoạt</Badge>
        </CardHeader>
        <CardContent className="space-y-3">
          {workflows.map((wf, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-white dark:border-slate-800 dark:bg-slate-800/40 dark:hover:bg-slate-800 transition-colors"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <span className="font-semibold text-xs text-slate-900 dark:text-white">
                  {wf.name}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {wf.autoApproved}
                </span>
              </div>

              {/* Workflow Stepper Diagram */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {wf.steps.map((step, sIdx) => (
                  <React.Fragment key={sIdx}>
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200/90 shadow-sm dark:bg-slate-900 dark:border-slate-700">
                      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-blue-100 text-[10px] font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                        {sIdx + 1}
                      </span>
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {step}
                      </span>
                    </div>
                    {sIdx < wf.steps.length - 1 && (
                      <ArrowRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
