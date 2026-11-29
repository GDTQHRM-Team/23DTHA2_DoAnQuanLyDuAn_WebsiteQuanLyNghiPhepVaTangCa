export type UserRole = 'employee' | 'manager' | 'hr' | 'admin';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: UserRole;
  department: string;
  position: string;
  employeeCode: string;
  pendingApprovalsCount: number;
}
