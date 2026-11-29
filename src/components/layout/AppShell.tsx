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
  const { currentRole } = useUserRole();

  return (
    <div className="flex min-h-screen bg-slate-50/70 text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100">
      {/* Mobile Drawer */}
      <MobileNav />

      {/* Desktop Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0">
        <Header />

        {/* Prototype Testing Banner */}
        <div className="bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-transparent border-b border-blue-500/15 px-4 py-2 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-blue-600 animate-pulse" />
              <span className="font-semibold text-blue-900 dark:text-blue-300">
                {t('common.prototypeBadge')}
              </span>
              <span className="text-slate-400">•</span>
              <span className="text-slate-600 dark:text-slate-400">
                Chế độ xem: <strong className="text-slate-900 dark:text-white uppercase">{t(`roles.${currentRole}`)}</strong>
              </span>
            </div>
            <span className="text-[11px] text-slate-500 hidden sm:inline">
              Sử dụng menu trên Header để đổi qua lại giữa 4 vai trò & kiểm tra giao diện
            </span>
          </div>
        </div>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Floating AI Chatbot Button Placeholder */}
      <ChatbotButton />
    </div>
  );
}
