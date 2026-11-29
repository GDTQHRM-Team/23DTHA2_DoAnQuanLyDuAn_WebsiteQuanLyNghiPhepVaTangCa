'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, UserRole } from '@/types/user';
import { MOCK_USERS } from '@/data/mockUsers';

interface UserRoleContextType {
  currentRole: UserRole;
  currentUser: UserProfile;
  switchRole: (role: UserRole) => void;
  allUsers: Record<UserRole, UserProfile>;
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
  const [currentRole, setCurrentRole] = useState<UserRole>('employee');
  const [currentUser, setCurrentUser] = useState<UserProfile>(MOCK_USERS.employee);
  const [activeNav, setActiveNav] = useState<string>('dashboard');
  const [isSidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState<boolean>(false);

  useEffect(() => {
    try {
      const savedRole = localStorage.getItem('hrm_mock_role') as UserRole | null;
      if (savedRole && MOCK_USERS[savedRole]) {
        setCurrentRole(savedRole);
        setCurrentUser(MOCK_USERS[savedRole]);
      }
    } catch {}
  }, []);

  const switchRole = (role: UserRole) => {
    if (MOCK_USERS[role]) {
      setCurrentRole(role);
      setCurrentUser(MOCK_USERS[role]);
      try {
        localStorage.setItem('hrm_mock_role', role);
      } catch {}
    }
  };

  const toggleSidebar = () => {
    setSidebarCollapsed((prev) => !prev);
  };

  return (
    <UserRoleContext.Provider
      value={{
        currentRole,
        currentUser,
        switchRole,
        allUsers: MOCK_USERS,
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
