'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { UserProfile, UserRole } from '@/types/user';

interface UserRoleContextType {
  currentRole: UserRole;
  currentUser: UserProfile | null;
  isLoadingAuth: boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  refreshKey: number;
  triggerRefresh: () => void;
  activeNav: string;
  setActiveNav: (navId: string) => void;
  isSidebarCollapsed: boolean;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  isMobileNavOpen: boolean;
  setIsMobileNavOpen: (open: boolean) => void;
}

const UserRoleContext = createContext<UserRoleContextType | undefined>(undefined);

export function UserRoleProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState<boolean>(true);
  const [refreshKey, setRefreshKey] = useState<number>(0);
  const [activeNav, setActiveNav] = useState<string>('dashboard');
  const [isSidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState<boolean>(false);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.user || null);
      } else {
        setCurrentUser(null);
      }
    } catch {
      setCurrentUser(null);
    } finally {
      setIsLoadingAuth(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const triggerRefresh = useCallback(() => {
    setRefreshKey((k) => k + 1);
    refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.error || 'Đăng nhập thất bại.' };
      }
      setCurrentUser(data.user);
      setActiveNav('dashboard');
      setRefreshKey((k) => k + 1);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Không thể kết nối máy chủ.' };
    }
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      setCurrentUser(null);
      setActiveNav('dashboard');
    }
  };

  const toggleSidebar = () => {
    setSidebarCollapsed((prev) => !prev);
  };

  return (
    <UserRoleContext.Provider
      value={{
        currentRole: currentUser?.role || 'employee',
        currentUser,
        isLoadingAuth,
        login,
        logout,
        refreshUser,
        refreshKey,
        triggerRefresh,
        activeNav,
        setActiveNav,
        isSidebarCollapsed,
        toggleSidebar,
        setSidebarCollapsed,
        isMobileNavOpen,
        setIsMobileNavOpen,
      }}
    >
      {children}
    </UserRoleContext.Provider>
  );
}

export function useUserRole() {
  const context = useContext(UserRoleContext);
  if (!context) {
    throw new Error('useUserRole must be used within a UserRoleProvider');
  }
  return context;
}
