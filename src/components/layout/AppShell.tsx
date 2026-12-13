'use client';

import React from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { MobileNav } from './MobileNav';
import { ChatbotButton } from './ChatbotButton';
import { useLanguage } from '@/context/LanguageContext';
import { useUserRole } from '@/context/UserRoleContext';

export function AppShell({ children }: { children: React.ReactNode }) {
  const { t } = useLanguage();
  const { currentRole, currentUser } = useUserRole();

  return (
    <div className="flex min-h-screen bg-slate-50/70 text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100">
      <MobileNav />
      <Sidebar />

      <div className="flex flex-1 flex-col min-w-0">
        <Header />

        <div className="bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-transparent border-b border-blue-500/15 px-4 py-1.5 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500" />
              <span className="font-semibold text-blue-900 dark:text-blue-300">
                {t('common.prototypeBadge')}
              </span>
              <span className="text-slate-400">•</span>
              <span className="text-slate-600 dark:text-slate-400">
                {t('roles.currentRoleBadge')}{' '}
                <strong className="text-slate-900 dark:text-white uppercase">
                  {t(`roles.${currentRole}`)}
                </strong>
                {currentUser && (
                  <span className="ml-1.5 text-slate-500">
                    ({currentUser.employeeCode} • {currentUser.department})
                  </span>
                )}
              </span>
            </div>
          </div>
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      <ChatbotButton />
    </div>
  );
}
