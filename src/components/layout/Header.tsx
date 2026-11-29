'use client';

import React from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useUserRole } from '@/context/UserRoleContext';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { RoleSwitcher } from '@/components/common/RoleSwitcher';
import { NotificationBell } from '@/components/common/NotificationBell';
import { UserProfileMenu } from '@/components/common/UserProfileMenu';
import { Menu, Layers, PanelLeftClose, PanelLeft } from 'lucide-react';

export function Header() {
  const { t } = useLanguage();
  const { isSidebarCollapsed, toggleSidebar, setIsMobileNavOpen } = useUserRole();

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200/80 bg-white/80 px-4 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/80 sm:px-6">
      {/* Left side: Mobile toggle + Sidebar collapse button + Logo/Breadcrumbs */}
      <div className="flex items-center gap-3">
        {/* Mobile menu button */}
        <button
          onClick={() => setIsMobileNavOpen(true)}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 lg:hidden"
          aria-label="Open mobile menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Desktop Sidebar Toggle */}
        <button
          onClick={toggleSidebar}
          className="hidden lg:flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 transition-colors"
          title={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-label="Toggle sidebar"
        >
          {isSidebarCollapsed ? (
            <PanelLeft className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </button>

        {/* Brand indicator on mobile or breadcrumb on desktop */}
        <div className="flex items-center gap-2 lg:hidden">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm shadow-blue-500/20">
            <Layers className="h-4 w-4" />
          </div>
          <span className="font-bold text-slate-900 dark:text-white text-sm">
            {t('common.systemName')}
          </span>
        </div>

        <Breadcrumbs />
      </div>

      {/* Right side: Role Switcher, Language Switcher, Theme Toggle, Notifications, Profile */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Prototype Role Switcher */}
        <RoleSwitcher />

        <div className="h-4 w-[1px] bg-slate-200 dark:bg-slate-800 hidden sm:block mx-1" />

        {/* Language Switcher */}
        <LanguageSwitcher />

        {/* Theme Toggle */}
        <ThemeToggle />

        {/* Notification Bell */}
        <NotificationBell />

        <div className="h-4 w-[1px] bg-slate-200 dark:bg-slate-800 hidden sm:block mx-1" />

        {/* User Profile Menu */}
        <UserProfileMenu />
      </div>
    </header>
  );
}
