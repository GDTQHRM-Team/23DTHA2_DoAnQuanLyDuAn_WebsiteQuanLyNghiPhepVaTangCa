'use client';

import React from 'react';
import { RequestModule } from '@/components/requests/RequestModule';
import { AppShell } from '@/components/layout/AppShell';
import { RoleDashboardPreview } from '@/components/dashboard/RoleDashboardPreview';
import { LoginView } from '@/components/auth/LoginView';
import { useUserRole } from '@/context/UserRoleContext';
import { Layers } from 'lucide-react';

export default function Home() {
  const { activeNav, currentRole, currentUser, isLoadingAuth } = useUserRole();

  if (isLoadingAuth) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white animate-pulse">
          <Layers className="h-6 w-6" />
        </div>
        <p className="text-xs text-slate-500">Đang kiểm tra phiên đăng nhập...</p>
      </div>
    );
  }

  if (!currentUser) {
    return <LoginView />;
  }

  return (
    <AppShell>
      {activeNav === 'dashboard' ? (
        <RoleDashboardPreview />
      ) : (
        <RequestModule key={`${activeNav}-${currentRole}`} view={activeNav} />
      )}
    </AppShell>
  );
}
