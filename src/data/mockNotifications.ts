export interface NotificationItem {
  id: string;
  titleKey: string;
  descKey: string;
  time: string;
  unread: boolean;
  type: 'leave' | 'overtime' | 'system' | 'approval';
}

export const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    titleKey: 'notif.leaveApprovedTitle',
    descKey: 'notif.leaveApprovedDesc',
    time: '10 phút trước',
    unread: true,
    type: 'leave',
  },
  {
    id: 'notif-2',
    titleKey: 'notif.otAssignedTitle',
    descKey: 'notif.otAssignedDesc',
    time: '1 giờ trước',
    unread: true,
    type: 'overtime',
  },
  {
    id: 'notif-3',
    titleKey: 'notif.pendingApprovalTitle',
    descKey: 'notif.pendingApprovalDesc',
    time: '3 giờ trước',
    unread: false,
    type: 'approval',
  },
  {
    id: 'notif-4',
    titleKey: 'notif.policyUpdateTitle',
    descKey: 'notif.policyUpdateDesc',
    time: 'Hôm qua',
    unread: false,
    type: 'system',
  },
];
