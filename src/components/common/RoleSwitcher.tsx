'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useUserRole } from '@/context/UserRoleContext';
import { useLanguage } from '@/context/LanguageContext';
import { UserRole } from '@/types/user';
import { Badge } from '@/components/ui/Badge';
import { User, Users, ShieldCheck, Briefcase, ChevronDown, Check } from 'lucide-react';

export function RoleSwitcher() {
  const { currentRole, switchRole, currentUser, allUsers } = useUserRole();
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const roles: { role: UserRole; icon: React.ReactNode; labelKey: string; color: string }[] = [
    {
      role: 'employee',
      icon: <User className="h-3.5 w-3.5" />,
      labelKey: 'roles.employee',
      color: 'bg-emerald-500',
    },
    {
      role: 'manager',
      icon: <Briefcase className="h-3.5 w-3.5" />,
      labelKey: 'roles.manager',
      color: 'bg-blue-500',
    },
    {
      role: 'hr',
      icon: <Users className="h-3.5 w-3.5" />,
      labelKey: 'roles.hr',
      color: 'bg-purple-500',
    },
    {
      role: 'admin',
      icon: <ShieldCheck className="h-3.5 w-3.5" />,
      labelKey: 'roles.admin',
      color: 'bg-rose-500',
    },
  ];

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Role Picker Trigger */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 rounded-lg border border-slate-200/90 bg-slate-50/80 px-2.5 py-1.5 text-xs font-medium text-slate-800 transition-all hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-700/80"
        aria-label="Switch test role"
      >
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-blue-600 animate-pulse" />
          <span className="hidden sm:inline text-slate-500 dark:text-slate-400 font-normal">
            {t('common.role')}:
          </span>
          <span className="font-semibold text-slate-900 dark:text-white">
            {t(`roles.${currentRole}`)}
          </span>
        </span>
        <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
      </button>

      {/* Role Picker Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-1.5 w-72 origin-top-right rounded-xl border border-slate-200 bg-white p-2 shadow-xl ring-1 ring-black/5 dark:border-slate-800 dark:bg-slate-900 z-50">
          <div className="px-2 py-1.5 border-b border-slate-100 dark:border-slate-800 mb-1">
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              {t('roles.switcherTitle')}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {t('roles.switcherDesc')}
            </p>
          </div>

          <div className="space-y-1">
            {roles.map((item) => {
              const isSelected = currentRole === item.role;
              const mockUser = allUsers[item.role];
              return (
                <button
                  key={item.role}
                  onClick={() => {
                    switchRole(item.role);
                    setIsOpen(false);
                  }}
                  className={`flex w-full items-start justify-between rounded-lg p-2 text-left transition-colors ${
                    isSelected
                      ? 'bg-blue-50/80 text-blue-900 dark:bg-blue-950/60 dark:text-blue-100'
                      : 'hover:bg-slate-50 text-slate-700 dark:hover:bg-slate-800/60 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {item.icon}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-semibold">
                          {t(item.labelKey)}
                        </span>
                        {mockUser.pendingApprovalsCount > 0 && (
                          <Badge variant="warning" size="sm">
                            {mockUser.pendingApprovalsCount} chờ duyệt
                          </Badge>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {mockUser.name} • {mockUser.position}
                      </p>
                    </div>
                  </div>
                  {isSelected && <Check className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-1" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
