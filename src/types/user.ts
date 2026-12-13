export type UserRole = 'employee' | 'manager' | 'hr' | 'admin';

export interface UserProfile {
  id: number;
  employeeCode: string;
  name: string;
  email: string;
  avatar: string;
  role: UserRole;
  departmentId: number;
  department: string;
  position: string;
  annualLeaveTotal: number;
  annualLeaveUsed: number;
  pendingAnnualLeaveDays?: number;
  remainingLeaveDays?: number;
  pendingApprovalsCount: number;
  unreadNotificationsCount?: number;
}

export type RequestType = 'leave' | 'overtime';
export type LeaveType = 'annual' | 'sick' | 'personal' | 'unpaid';
export type RequestStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

export interface ApprovalStepDTO {
  id: number;
  stepOrder: number;
  approverRole: 'manager' | 'hr' | 'admin';
  approverId: number | null;
  approverName: string | null;
  status: 'waiting' | 'pending' | 'approved' | 'rejected' | 'skipped';
  comment: string | null;
  actedAt: string | null;
}

export interface ApprovalHistoryDTO {
  id: number;
  requestId: number;
  actorId: number;
  actorName: string;
  actorRole: string;
  action: 'submitted' | 'approved' | 'rejected' | 'cancelled';
  stepOrder: number | null;
  comment: string | null;
  createdAt: string;
}

export interface HrmRequestDTO {
  id: number;
  requestCode: string;
  userId: number;
  userName: string;
  employeeCode: string;
  departmentName: string;
  avatar: string | null;
  createdById: number;
  createdByName?: string;
  type: RequestType;
  leaveType: LeaveType | null;
  startDate: string;
  endDate: string;
  daysCount: number;
  hoursCount: number;
  reason: string;
  status: RequestStatus;
  currentStep: number;
  totalSteps: number;
  currentApproverRole?: string | null;
  createdAt: string;
  updatedAt: string;
  steps?: ApprovalStepDTO[];
  history?: ApprovalHistoryDTO[];
  overlapWarning?: string | null;
  requesterRemainingLeave?: number;
}

export interface NotificationDTO {
  id: number;
  type: 'leave' | 'overtime' | 'approval' | 'system';
  title: string;
  message: string;
  relatedRequestId: number | null;
  isRead: boolean;
  createdAt: string;
}
