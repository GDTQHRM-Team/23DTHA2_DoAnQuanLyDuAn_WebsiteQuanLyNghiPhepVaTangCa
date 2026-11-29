import { UserRole } from './user';

export interface NavItem {
  id: string;
  labelKey: string;
  icon: string;
  href: string;
  roles: UserRole[];
  badgeKey?: 'pendingApprovals';
  children?: {
    id: string;
    labelKey: string;
    href: string;
    roles: UserRole[];
  }[];
}
