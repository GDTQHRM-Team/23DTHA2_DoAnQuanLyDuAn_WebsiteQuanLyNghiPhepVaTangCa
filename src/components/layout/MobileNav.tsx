'use client';

import React from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useUserRole } from '@/context/UserRoleContext';
import { NAVIGATION_ITEMS } from '@/data/navigation';
import { NavItem } from '@/types/navigation';
import { Badge } from '@/components/ui/Badge';
import {
  LayoutDashboard,
  CalendarOff,
  Clock,
  CheckSquare,
  CalendarDays,
  Users,
  BarChart3,
  Sliders,
  Layers,
  X,
} from 'lucide-react';

export function MobileNav() {
  const { t } = useLanguage();
  const {
    currentRole,
    currentUser,
    activeNav,
    setActiveNav,
    isMobileNavOpen,
    setIsMobileNavOpen,
  } = useUserRole();

  if (!isMobileNavOpen) return null;

  const getIcon = (name: string, className = 'h-4 w-4') => {
    switch (name) {
      case 'LayoutDashboard':
        return <LayoutDashboard className={className} />;
      case 'CalendarOff':
        return <CalendarOff className={className} />;
      case 'Clock':
        return <Clock className={className} />;
      case 'CheckSquare':
        return <CheckSquare className={className} />;
      case 'CalendarDays':
        return <CalendarDays className={className} />;
      case 'Users':
        return <Users className={className} />;
      case 'BarChart3':
        return <BarChart3 className={className} />;
      case 'Sliders':
        return <Sliders className={className} />;
      default:
        return <Layers className={className} />;
    }
  };

  const filteredNavItems = NAVIGATION_ITEMS.filter((item) =>
    item.roles.includes(currentRole)
  );

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
        onClick={() => setIsMobileNavOpen(false)}
      />

      {/* Drawer */}
      <div className="fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-white p-4 shadow-2xl dark:bg-slate-900 flex flex-col z-50">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <span className="font-bold text-slate-900 dark:text-white text-sm">
                {t('common.systemName')}
              </span>
              <span className="block text-[10px] text-blue-600 dark:text-blue-400 font-semibold uppercase">
                {t(`roles.${currentRole}`)}
              </span>
            </div>
          </div>
          <button
            onClick={() => setIsMobileNavOpen(false)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 space-y-1">
          {filteredNavItems.map((item: NavItem) => {
            const isActive = activeNav === item.id;
            const pendingBadge =
              item.badgeKey === 'pendingApprovals' && currentUser.pendingApprovalsCount > 0
                ? currentUser.pendingApprovalsCount
                : null;

            return (
              <div key={item.id} className="space-y-1">
                <button
                  onClick={() => {
                    setActiveNav(item.id);
                    setIsMobileNavOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300 font-semibold'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {getIcon(item.icon, 'h-4 w-4')}
                    <span>{t(item.labelKey)}</span>
                  </div>
                  {pendingBadge !== null && (
                    <Badge variant="warning" size="sm">
                      {pendingBadge}
                    </Badge>
                  )}
                </button>

                {item.children && (
                  <div className="ml-6 space-y-1 border-l border-slate-200 pl-3 dark:border-slate-800">
                    {item.children
                      .filter((child) => child.roles.includes(currentRole))
                      .map((child) => (
                        <button
                          key={child.id}
                          onClick={() => {
                            setActiveNav(child.id);
                            setIsMobileNavOpen(false);
                          }}
                          className={`flex w-full items-center py-1.5 text-xs text-left ${
                            activeNav === child.id
                              ? 'text-blue-600 font-semibold'
                              : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
                          }`}
                        >
                          {t(child.labelKey)}
                        </button>
                      ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
