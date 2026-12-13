'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useUserRole } from '@/context/UserRoleContext';
import { useLanguage } from '@/context/LanguageContext';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { LogOut, ChevronDown, Shield } from 'lucide-react';

export function UserProfileMenu() {
  const { currentUser, currentRole, logout } = useUserRole();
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

  if (!currentUser) return null;

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 rounded-lg p-1.5 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
        aria-label="User profile menu"
      >
        <Avatar src={currentUser.avatar} name={currentUser.name} size="sm" />
        <div className="hidden text-left md:block">
          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-none">
            {currentUser.name}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5">
            {currentUser.position}
          </p>
        </div>
        <ChevronDown className="h-3.5 w-3.5 text-slate-400 hidden md:block" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-1.5 w-72 origin-top-right rounded-xl border border-slate-200 bg-white p-2 shadow-xl ring-1 ring-black/5 dark:border-slate-800 dark:bg-slate-900 z-50">
          <div className="flex items-center gap-3 border-b border-slate-100 p-2 pb-3 dark:border-slate-800">
            <Avatar src={currentUser.avatar} name={currentUser.name} size="md" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                {currentUser.name}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {currentUser.email}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                <Badge variant="primary" size="sm">
                  {currentUser.employeeCode}
                </Badge>
                <span className="text-[10px] text-slate-400">
                  {currentUser.department}
                </span>
              </div>
            </div>
          </div>

          <div className="p-2 text-xs space-y-1 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 flex items-center gap-1">
                <Shield className="h-3.5 w-3.5 text-blue-500" />
                {t('common.role')}:
              </span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {t(`roles.${currentRole}`)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Phép năm còn lại:</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                {currentUser.remainingLeaveDays ?? 0} / {currentUser.annualLeaveTotal} ngày
              </span>
            </div>
          </div>

          <div className="mt-1 pt-1">
            <button
              onClick={async () => {
                setIsOpen(false);
                await logout();
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
            >
              <LogOut className="h-4 w-4" />
              <span>{t('common.logout')}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
