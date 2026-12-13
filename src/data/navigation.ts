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
];
