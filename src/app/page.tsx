'use client';

import React from 'react';
import { RequestModule } from '@/components/requests/RequestModule';
import { AppShell } from '@/components/layout/AppShell';
import { RoleDashboardPreview } from '@/components/dashboard/RoleDashboardPreview';
import { useUserRole } from '@/context/UserRoleContext';
import { useLanguage } from '@/context/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ArrowLeft, Construction, CheckCircle2, Shield } from 'lucide-react';

export default function Home() {
  const { activeNav, setActiveNav, currentRole, currentUser } = useUserRole();
  const { t } = useLanguage();

  return (
    <AppShell>
      {activeNav === 'dashboard' ? (
        <RoleDashboardPreview />
      ) : /^(leave(-create|-my)?$|overtime|approvals)/.test(activeNav) ? (
        <RequestModule key={`${activeNav}-${currentRole}`} view={activeNav} />
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setActiveNav('dashboard')}
              className="gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Quay lại Dashboard</span>
            </Button>
            <div className="flex items-center gap-2">
              <Badge variant="primary">Module ID: {activeNav}</Badge>
              <Badge variant="outline">Vai trò: {t(`roles.${currentRole}`)}</Badge>
            </div>
          </div>

          <Card className="border-dashed border-2 border-slate-300 dark:border-slate-700 bg-white/50 dark:bg-slate-900/50">
            <CardHeader className="text-center pb-2">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                <Construction className="h-6 w-6" />
              </div>
              <CardTitle className="text-lg">
                Màn hình: {activeNav}
              </CardTitle>
              <CardDescription>
                Khung giao diện mẫu (Phase 1 UI Prototype) — Sẵn sàng triển khai logic nghiệp vụ ở Phase 2
              </CardDescription>
            </CardHeader>
            <CardContent className="max-w-xl mx-auto space-y-4 pt-2">
              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Phân quyền người dùng:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                    <Shield className="h-3.5 w-3.5 text-emerald-500" />
                    Đã cấp quyền ({currentUser.position})
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Trạng thái phát triển:</span>
                  <span className="text-blue-600 dark:text-blue-400 font-medium flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Đã chuẩn bị Wireframe & Blueprint
                  </span>
                </div>
              </div>

              <div className="text-center pt-2">
                <Button
                  variant="primary"
                  onClick={() => setActiveNav('dashboard')}
                >
                  Xem Bảng điều khiển (Dashboard)
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </AppShell>
  );
}
