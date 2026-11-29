'use client';

import React from 'react';
import { useUserRole } from '@/context/UserRoleContext';
import { EmployeeDashboardStub } from './EmployeeDashboardStub';
import { ManagerDashboardStub } from './ManagerDashboardStub';
import { HRDashboardStub } from './HRDashboardStub';
import { AdminDashboardStub } from './AdminDashboardStub';

export function RoleDashboardPreview() {
  const { currentRole } = useUserRole();

  switch (currentRole) {
    case 'employee':
      return <EmployeeDashboardStub />;
    case 'manager':
      return <ManagerDashboardStub />;
    case 'hr':
      return <HRDashboardStub />;
    case 'admin':
      return <AdminDashboardStub />;
    default:
      return <EmployeeDashboardStub />;
  }
}
