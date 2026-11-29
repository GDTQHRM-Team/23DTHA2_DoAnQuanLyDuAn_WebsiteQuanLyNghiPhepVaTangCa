import { NavItem } from '@/types/navigation';

export const NAVIGATION_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    labelKey: 'nav.dashboard',
    icon: 'LayoutDashboard',
    href: '/dashboard',
    roles: ['employee', 'manager', 'hr', 'admin'],
  },
  {
    id: 'leave',
    labelKey: 'nav.leave',
    icon: 'CalendarOff',
    href: '/leave',
    roles: ['employee', 'manager', 'hr', 'admin'],
    children: [
      {
        id: 'leave-create',
        labelKey: 'nav.leaveCreate',
        href: '/leave/create',
        roles: ['employee', 'manager', 'hr', 'admin'],
      },
      {
        id: 'leave-my',
        labelKey: 'nav.leaveMy',
        href: '/leave/my-requests',
        roles: ['employee', 'manager', 'hr', 'admin'],
      },
    ],
  },
  {
    id: 'overtime',
    labelKey: 'nav.overtime',
    icon: 'Clock',
    href: '/overtime',
    roles: ['employee', 'manager', 'hr', 'admin'],
    children: [
      {
        id: 'overtime-create',
        labelKey: 'nav.overtimeCreate',
        href: '/overtime/create',
        roles: ['employee', 'manager', 'hr', 'admin'],
      },
      {
        id: 'overtime-my',
        labelKey: 'nav.overtimeMy',
        href: '/overtime/my-requests',
        roles: ['employee', 'manager', 'hr', 'admin'],
      },
      {
        id: 'overtime-team',
        labelKey: 'nav.overtimeTeam',
        href: '/overtime/team',
        roles: ['manager'],
      },
    ],
  },
  {
    id: 'approvals',
    labelKey: 'nav.approvals',
    icon: 'CheckSquare',
    href: '/approvals',
    roles: ['manager', 'hr', 'admin'],
    badgeKey: 'pendingApprovals',
  },
  {
    id: 'calendar',
    labelKey: 'nav.calendar',
    icon: 'CalendarDays',
    href: '/calendar',
    roles: ['employee', 'manager', 'hr', 'admin'],
  },
  {
    id: 'hr-management',
    labelKey: 'nav.hrManagement',
    icon: 'Users',
    href: '/hr-management',
    roles: ['hr', 'admin'],
    children: [
      {
        id: 'employees',
        labelKey: 'nav.employees',
        href: '/employees',
        roles: ['hr', 'admin'],
      },
      {
        id: 'departments',
        labelKey: 'nav.departments',
        href: '/departments',
        roles: ['hr', 'admin'],
      },
      {
        id: 'leave-policies',
        labelKey: 'nav.leavePolicies',
        href: '/leave-policies',
        roles: ['hr', 'admin'],
      },
    ],
  },
  {
    id: 'reports',
    labelKey: 'nav.reports',
    icon: 'BarChart3',
    href: '/reports',
    roles: ['manager', 'hr', 'admin'],
  },
  {
    id: 'settings',
    labelKey: 'nav.settings',
    icon: 'Sliders',
    href: '/settings',
    roles: ['admin'],
    children: [
      {
        id: 'users-roles',
        labelKey: 'nav.usersRoles',
        href: '/settings/roles',
        roles: ['admin'],
      },
      {
        id: 'workflow-config',
        labelKey: 'nav.workflowConfig',
        href: '/settings/workflows',
        roles: ['admin'],
      },
      {
        id: 'audit-log',
        labelKey: 'nav.auditLog',
        href: '/settings/audit',
        roles: ['admin'],
      },
    ],
  },
];
