'use client';

import React, { useState } from 'react';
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
  ChevronDown,
  Layers,
  Sparkles,
} from 'lucide-react';

export function Sidebar() {
  const { t } = useLanguage();
  const { currentRole, currentUser, activeNav, setActiveNav, isSidebarCollapsed } = useUserRole();
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    leave: true,
    overtime: true,
    'hr-management': true,
    settings: true,
  });

  const toggleGroup = (groupId: string) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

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

  // Filter items allowed for current role
  const filteredNavItems = NAVIGATION_ITEMS.filter((item) =>
    item.roles.includes(currentRole)
  );

  return (
    <aside
      className={`hidden lg:flex flex-col border-r border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-slate-900 transition-all duration-300 ease-in-out shrink-0 select-none ${
        isSidebarCollapsed ? 'w-[72px]' : 'w-[260px]'
      }`}
    >
      {/* Brand Header */}
      <div className="flex h-16 items-center px-4 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-700 to-blue-500 text-white shadow-md shadow-blue-500/25">
            <Layers className="h-5 w-5" />
          </div>
          {!isSidebarCollapsed && (
            <div className="min-w-0 transition-opacity duration-200">
              <span className="font-bold text-slate-900 dark:text-white text-base tracking-tight block truncate">
                {t('common.systemName')}
              </span>
              <span className="text-[10px] text-blue-600 dark:text-blue-400 font-medium block truncate">
                Enterprise HRM
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Role Indicator Banner */}
      {!isSidebarCollapsed && (
        <div className="mx-3 mt-3 p-2.5 rounded-lg bg-slate-50 border border-slate-200/60 dark:bg-slate-800/50 dark:border-slate-800">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-500 dark:text-slate-400">
              {t('roles.currentRoleBadge')}
            </span>
            <span className="font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wider text-[10px]">
              {t(`roles.${currentRole}`)}
            </span>
          </div>
        </div>
      )}

      {/* Navigation Menu List */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {filteredNavItems.map((item: NavItem) => {
          const isActive =
            activeNav === item.id ||
            item.children?.some((child) => child.id === activeNav);
          const hasChildren = item.children && item.children.length > 0;
          const isGroupExpanded = expandedGroups[item.id] ?? false;

          // Pending badge calculation
          const pendingBadge =
            item.badgeKey === 'pendingApprovals' && currentUser.pendingApprovalsCount > 0
              ? currentUser.pendingApprovalsCount
              : null;

          if (isSidebarCollapsed) {
            // Collapsed icon-only mode
            return (
              <div key={item.id} className="relative group">
                <button
                  onClick={() => {
                    setActiveNav(item.id);
                  }}
                  className={`flex h-10 w-full items-center justify-center rounded-lg transition-all ${
                    isActive
                      ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                  }`}
                  title={t(item.labelKey)}
                >
                  {getIcon(item.icon, 'h-5 w-5')}
                  {pendingBadge !== null && (
                    <span className="absolute top-1 right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-white px-1">
                      {pendingBadge}
                    </span>
                  )}
                </button>
              </div>
            );
          }

          // Expanded mode
          return (
            <div key={item.id} className="space-y-0.5">
              <button
                onClick={() => {
                  if (hasChildren) {
                    toggleGroup(item.id);
                  } else {
                    setActiveNav(item.id);
                  }
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-blue-50/90 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 font-semibold'
                    : 'text-slate-700 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-slate-100'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={
                      isActive
                        ? 'text-blue-600 dark:text-blue-400'
                        : 'text-slate-400 group-hover:text-slate-600'
                    }
                  >
                    {getIcon(item.icon, 'h-4 w-4')}
                  </span>
                  <span>{t(item.labelKey)}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  {pendingBadge !== null && (
                    <Badge variant="warning" size="sm" className="font-bold">
                      {pendingBadge}
                    </Badge>
                  )}
                  {hasChildren && (
                    <ChevronDown
                      className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-200 ${
                        isGroupExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  )}
                </div>
              </button>

              {/* Child Submenu */}
              {hasChildren && isGroupExpanded && (
                <div className="ml-6 space-y-0.5 border-l border-slate-200/80 pl-2.5 dark:border-slate-800">
                  {item.children
                    ?.filter((child) => child.roles.includes(currentRole))
                    .map((child) => {
                      const isChildActive = activeNav === child.id;
                      return (
                        <button
                          key={child.id}
                          onClick={() => setActiveNav(child.id)}
                          className={`flex w-full items-center justify-between rounded-md px-2 py-1.5 text-xs transition-colors ${
                            isChildActive
                              ? 'text-blue-600 font-semibold bg-blue-50/50 dark:text-blue-400 dark:bg-blue-950/40'
                              : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/40'
                          }`}
                        >
                          <span>{t(child.labelKey)}</span>
                        </button>
                      );
                    })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Footer Info */}
      {!isSidebarCollapsed && (
        <div className="border-t border-slate-200/80 p-3 dark:border-slate-800">
          <div className="rounded-lg bg-gradient-to-br from-blue-50 to-indigo-50/50 p-2.5 dark:from-slate-800/60 dark:to-slate-800/30 border border-blue-100/60 dark:border-slate-700/60">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
              <span className="text-[11px] font-semibold text-slate-800 dark:text-slate-200">
                AI Copilot Ready
              </span>
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
              Phê duyệt thông minh & tích hợp Chatbot Gemini ở Phase 2
            </p>
          </div>
        </div>
      )}
    </aside>
  );
}
