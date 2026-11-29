'use client';

import React from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useUserRole } from '@/context/UserRoleContext';
import { ChevronRight, Home } from 'lucide-react';

export function Breadcrumbs() {
  const { t } = useLanguage();
  const { activeNav } = useUserRole();

  const getNavLabel = (id: string) => {
    switch (id) {
      case 'dashboard':
        return t('breadcrumbs.dashboard');
      case 'leave':
      case 'leave-create':
      case 'leave-my':
        return t('breadcrumbs.leave');
      case 'overtime':
      case 'overtime-create':
      case 'overtime-my':
      case 'overtime-team':
        return t('breadcrumbs.overtime');
      case 'approvals':
        return t('breadcrumbs.approvals');
      case 'calendar':
        return t('breadcrumbs.calendar');
      case 'hr-management':
      case 'employees':
      case 'departments':
      case 'leave-policies':
        return t('breadcrumbs.hr');
      case 'reports':
        return t('breadcrumbs.reports');
      case 'settings':
      case 'users-roles':
      case 'workflow-config':
      case 'audit-log':
        return t('breadcrumbs.settings');
      default:
        return t('breadcrumbs.dashboard');
    }
  };

  return (
    <nav className="hidden sm:flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
      <span className="flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-200">
        <Home className="h-3.5 w-3.5" />
        <span>{t('breadcrumbs.home')}</span>
      </span>
      <ChevronRight className="h-3.5 w-3.5 text-slate-300 dark:text-slate-600" />
      <span className="font-medium text-slate-900 dark:text-slate-100">
        {getNavLabel(activeNav)}
      </span>
    </nav>
  );
}
