'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useUserRole } from '@/context/UserRoleContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { HrmRequestDTO, LeaveType } from '@/types/user';
import { RequestTimelineModal } from './RequestTimelineModal';
import {
  CalendarOff,
  Clock,
  Check,
  X,
  AlertTriangle,
  History,
  Trash2,
  GitBranch,
} from 'lucide-react';

const ROLE_LABEL: Record<string, string> = {
  employee: 'Nhân viên',
  manager: 'Trưởng phòng',
  hr: 'Nhân sự (HR)',
  admin: 'Giám đốc',
};

const LEAVE_LABEL: Record<string, string> = {
  annual: 'Nghỉ phép năm',
  sick: 'Nghỉ ốm',
  personal: 'Nghỉ việc riêng',
  unpaid: 'Nghỉ không lương',
};

const inputCls =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';

interface BalanceInfo {
  annualLeaveTotal: number;
  annualLeaveUsed: number;
  pendingAnnualLeaveDays: number;
  remainingLeaveDays: number;
  availableToRequest: number;
}

interface TeamUser {
  id: number;
  employee_code: string;
  name: string;
  position: string;
}

export function RequestModule({ view }: { view: string }) {
  const { currentUser, currentRole, triggerRefresh, refreshKey } = useUserRole();
  const isLeave = view.startsWith('leave');
  const isOvertime = view.startsWith('overtime');
  const isCreate = view === 'leave-create' || view === 'leave' || view === 'overtime-create' || view === 'overtime' || view === 'overtime-team';
  const isApprovals = view === 'approvals';

  const [items, setItems] = useState<HrmRequestDTO[]>([]);
  const [historyItems, setHistoryItems] = useState<HrmRequestDTO[]>([]);
  const [balance, setBalance] = useState<BalanceInfo | null>(null);
  const [teamUsers, setTeamUsers] = useState<TeamUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [approvalTab, setApprovalTab] = useState<'pending' | 'history'>('pending');
  const [comments, setComments] = useState<Record<number, string>>({});
  const [selectedReq, setSelectedReq] = useState<HrmRequestDTO | null>(null);

  // Leave form state
  const [leaveType, setLeaveType] = useState<LeaveType>('annual');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isHalfDay, setIsHalfDay] = useState(false);
  const [reason, setReason] = useState('');

  // OT form state
  const [otDate, setOtDate] = useState('');
  const [otHours, setOtHours] = useState('2');
  const [targetUserId, setTargetUserId] = useState<string>('');

  const computedDays = React.useMemo(() => {
    if (!startDate) return 0;
    const end = endDate || startDate;
    if (end < startDate) return 0;
    if (isHalfDay && startDate === end) return 0.5;
    return Math.floor((Date.parse(end) - Date.parse(startDate)) / 86400000) + 1;
  }, [startDate, endDate, isHalfDay]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      if (isApprovals) {
        const [pendingRes, histRes] = await Promise.all([
          fetch('/api/approvals', { cache: 'no-store' }),
          fetch('/api/approvals/history', { cache: 'no-store' }),
        ]);
        if (pendingRes.ok) {
          const pData = await pendingRes.json();
          setItems(pData.items || []);
        }
        if (histRes.ok) {
          const hData = await histRes.json();
          setHistoryItems(hData.items || []);
        }
      } else if (isLeave) {
        const [listRes, balRes] = await Promise.all([
          fetch('/api/leave', { cache: 'no-store' }),
          fetch('/api/leave/balance', { cache: 'no-store' }),
        ]);
        if (listRes.ok) setItems((await listRes.json()).items || []);
        if (balRes.ok) setBalance(await balRes.json());
      } else if (isOvertime) {
        const scope = view === 'overtime-team' ? 'team' : 'mine';
        const listRes = await fetch(`/api/overtime?scope=${scope}`, { cache: 'no-store' });
        if (listRes.ok) setItems((await listRes.json()).items || []);
        if (view === 'overtime-team' && currentRole === 'manager') {
          const usersRes = await fetch('/api/users', { cache: 'no-store' });
          if (usersRes.ok) {
            const uList = (await usersRes.json()).items || [];
            setTeamUsers(uList);
          }
        }
      }
    } finally {
      setLoading(false);
    }
  }, [isApprovals, isLeave, isOvertime, view, currentRole]);

  useEffect(() => {
    loadData();
  }, [loadData, refreshKey]);

  const handleLeaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/leave', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leaveType,
          startDate,
          endDate: endDate || startDate,
          isHalfDay,
          reason,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: 'err', text: data.error || 'Không thể gửi đơn.' });
      } else {
        setMessage({
          type: 'ok',
          text: `Đã gửi đơn #${data.item.requestCode} và thông báo tới cấp phê duyệt.`,
        });
        setStartDate('');
        setEndDate('');
        setIsHalfDay(false);
        setReason('');
        await loadData();
        triggerRefresh();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleOvertimeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/overtime', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: otDate,
          hours: Number(otHours),
          reason,
          targetUserId: targetUserId ? Number(targetUserId) : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: 'err', text: data.error || 'Không thể đăng ký tăng ca.' });
      } else {
        setMessage({
          type: 'ok',
          text: `Đã tạo đơn tăng ca #${data.item.requestCode} thành công.`,
        });
        setOtDate('');
        setOtHours('2');
        setReason('');
        await loadData();
        triggerRefresh();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (req: HrmRequestDTO) => {
    setMessage(null);
    const endpoint =
      req.type === 'leave'
        ? `/api/leave/${req.id}/cancel`
        : `/api/overtime/${req.id}/cancel`;
    const res = await fetch(endpoint, { method: 'PATCH' });
    const data = await res.json();
    if (!res.ok) {
      setMessage({ type: 'err', text: data.error || 'Không thể huỷ đơn.' });
    } else {
      setMessage({ type: 'ok', text: `Đã huỷ đơn #${req.requestCode}.` });
      await loadData();
      triggerRefresh();
    }
  };

  const handleDecision = async (reqId: number, action: 'approve' | 'reject') => {
    const comment = (comments[reqId] || '').trim();
    if (action === 'reject' && !comment) {
      setMessage({ type: 'err', text: 'Vui lòng nhập ghi chú/lý do trước khi từ chối đơn.' });
      return;
    }
    setMessage(null);
    setSubmitting(true);
    try {
      const res = await fetch(`/api/approvals/${reqId}/decision`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, comment }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: 'err', text: data.error || 'Không thể xử lý đơn.' });
      } else {
        setMessage({
          type: 'ok',
          text:
            action === 'approve'
              ? 'Đã phê duyệt đơn và cập nhật tiến trình trong SQL Server.'
              : 'Đã từ chối đơn và gửi thông báo cho nhân viên.',
        });
        setComments((prev) => ({ ...prev, [reqId]: '' }));
        await loadData();
        triggerRefresh();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const filteredList = (isApprovals && approvalTab === 'history' ? historyItems : items).filter(
    (r) => statusFilter === 'all' || r.status === statusFilter
  );

  const previewChain = () => {
    if (isLeave) {
      return computedDays > 3 ? 'Trưởng phòng → HR → Giám đốc (3 cấp)' : 'Trưởng phòng → HR (2 cấp)';
    }
    const hrs = Number(otHours || 0);
    return hrs > 4 ? 'Trưởng phòng → HR → Giám đốc (3 cấp)' : 'Trưởng phòng → HR (2 cấp)';
  };

  return (
    <div className="space-y-6">
      {selectedReq && (
        <RequestTimelineModal request={selectedReq} onClose={() => setSelectedReq(null)} />
      )}

      {/* Leave Balance Banner on Leave Views */}
      {isLeave && balance && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-slate-500">Tổng phép năm</p>
              <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                {balance.annualLeaveTotal} ngày
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-slate-500">Đã sử dụng</p>
              <p className="text-xl font-bold text-blue-600 mt-1">
                {balance.annualLeaveUsed} ngày
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-slate-500">Đang chờ duyệt</p>
              <p className="text-xl font-bold text-amber-600 mt-1">
                {balance.pendingAnnualLeaveDays} ngày
              </p>
            </CardContent>
          </Card>
          <Card className="border-emerald-200 dark:border-emerald-900">
            <CardContent className="p-4">
              <p className="text-xs text-slate-500">Khả dụng để tạo đơn</p>
              <p className="text-xl font-bold text-emerald-600 mt-1">
                {balance.availableToRequest} ngày
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {message && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-xs font-medium ${
            message.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300'
              : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Creation Forms */}
      {isCreate && isLeave && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarOff className="h-5 w-5 text-blue-600" />
              <span>Tạo đơn xin nghỉ phép</span>
            </CardTitle>
            <CardDescription>
              Hệ thống tự động kiểm tra trùng ngày, số phép năm còn lại và định tuyến phê duyệt nhiều cấp.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLeaveSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Loại nghỉ phép</label>
                <select
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value as LeaveType)}
                  className={inputCls}
                >
                  <option value="annual">Nghỉ phép năm (trừ quỹ phép)</option>
                  <option value="sick">Nghỉ ốm</option>
                  <option value="personal">Nghỉ việc riêng</option>
                  <option value="unpaid">Nghỉ không lương</option>
                </select>
              </div>

              <div className="flex items-end pb-2">
                <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isHalfDay}
                    onChange={(e) => {
                      setIsHalfDay(e.target.checked);
                      if (e.target.checked && startDate) setEndDate(startDate);
                    }}
                    className="rounded border-slate-300"
                  />
                  <span>Nghỉ nửa ngày (0.5 ngày — áp dụng khi từ ngày = đến ngày)</span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">Từ ngày</label>
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    if (!endDate || isHalfDay) setEndDate(e.target.value);
                  }}
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">Đến ngày</label>
                <input
                  type="date"
                  required
                  disabled={isHalfDay}
                  value={isHalfDay ? startDate : endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className={inputCls}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold mb-1.5">Lý do nghỉ phép</label>
                <textarea
                  rows={2}
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Nhập lý do chi tiết..."
                  className={inputCls}
                />
              </div>

              <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/60">
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <GitBranch className="h-4 w-4 text-blue-600" />
                  <span>
                    Số ngày: <strong>{computedDays} ngày</strong> • Luồng duyệt dự kiến:{' '}
                    <strong className="text-blue-600 dark:text-blue-400">{previewChain()}</strong>
                  </span>
                </div>
                <Button type="submit" variant="primary" disabled={submitting}>
                  {submitting ? 'Đang gửi...' : 'Gửi đơn nghỉ phép'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {isCreate && isOvertime && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-600" />
              <span>
                {view === 'overtime-team'
                  ? 'Đăng ký tăng ca cho thành viên nhóm'
                  : 'Đăng ký làm thêm giờ (Overtime)'}
              </span>
            </CardTitle>
            <CardDescription>
              Giới hạn tối đa 40 giờ/tháng. Đơn &gt; 4 giờ/ngày cần phê duyệt 3 cấp tới Giám đốc.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleOvertimeSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl">
              {view === 'overtime-team' && currentRole === 'manager' && (
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold mb-1.5">
                    Chọn nhân viên trong phòng ({currentUser?.department})
                  </label>
                  <select
                    required
                    value={targetUserId}
                    onChange={(e) => setTargetUserId(e.target.value)}
                    className={inputCls}
                  >
                    <option value="">-- Chọn nhân viên --</option>
                    {teamUsers
                      .filter((u) => u.id !== currentUser?.id)
                      .map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name} ({u.employee_code} - {u.position})
                        </option>
                      ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold mb-1.5">Ngày tăng ca</label>
                <input
                  type="date"
                  required
                  value={otDate}
                  onChange={(e) => setOtDate(e.target.value)}
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">Số giờ tăng ca (0.5 - 12h)</label>
                <input
                  type="number"
                  min="0.5"
                  max="12"
                  step="0.5"
                  required
                  value={otHours}
                  onChange={(e) => setOtHours(e.target.value)}
                  className={inputCls}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold mb-1.5">Nội dung công việc / Lý do OT</label>
                <textarea
                  rows={2}
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="VD: Triển khai bản vá production, kiểm thử Sprint..."
                  className={inputCls}
                />
              </div>

              <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/60">
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <GitBranch className="h-4 w-4 text-blue-600" />
                  <span>
                    Luồng duyệt dự kiến:{' '}
                    <strong className="text-blue-600 dark:text-blue-400">{previewChain()}</strong>
                  </span>
                </div>
                <Button type="submit" variant="primary" disabled={submitting}>
                  {submitting ? 'Đang gửi...' : 'Gửi đăng ký tăng ca'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Approvals Tabs + List OR My Requests List */}
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle>
              {isApprovals
                ? approvalTab === 'pending'
                  ? `Hàng đợi phê duyệt (${ROLE_LABEL[currentRole]})`
                  : 'Lịch sử phê duyệt & Tất cả đơn'
                : view === 'overtime-team'
                ? 'Danh sách tăng ca phòng ban'
                : isLeave
                ? 'Danh sách đơn nghỉ phép của tôi'
                : 'Danh sách đơn tăng ca của tôi'}
            </CardTitle>
            <CardDescription>
              Bấm &quot;Lịch sử duyệt&quot; ở từng đơn để xem chi tiết luồng phê duyệt nhiều cấp.
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isApprovals && (
              <div className="flex rounded-lg border border-slate-200 p-0.5 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setApprovalTab('pending')}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                    approvalTab === 'pending'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                  }`}
                >
                  Chờ duyệt ({items.length})
                </button>
                <button
                  type="button"
                  onClick={() => setApprovalTab('history')}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                    approvalTab === 'history'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                  }`}
                >
                  Lịch sử ({historyItems.length})
                </button>
              </div>
            )}

            {(!isApprovals || approvalTab === 'history') && (
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="all">Tất cả trạng thái</option>
                <option value="pending">Chờ duyệt</option>
                <option value="approved">Đã duyệt</option>
                <option value="rejected">Từ chối</option>
                <option value="cancelled">Đã huỷ</option>
              </select>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-3 text-xs">
          {loading ? (
            <p className="py-6 text-center text-slate-500">Đang tải dữ liệu từ SQL Server...</p>
          ) : filteredList.length === 0 ? (
            <p className="py-6 text-center text-slate-500">Không có đơn nào phù hợp.</p>
          ) : (
            filteredList.map((r) => (
              <div
                key={r.id}
                className="rounded-xl border border-slate-200/80 p-4 dark:border-slate-800 space-y-3 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <Avatar src={r.avatar || undefined} name={r.userName} size="md" />
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-blue-600 dark:text-blue-400">
                          #{r.requestCode}
                        </span>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {r.userName} ({r.employeeCode})
                        </span>
                        <Badge variant="outline" size="sm">
                          {r.departmentName}
                        </Badge>
                        <Badge variant="primary" size="sm">
                          {r.type === 'leave'
                            ? `${LEAVE_LABEL[r.leaveType || 'annual']} (${r.daysCount} ngày)`
                            : `Tăng ca (${r.hoursCount} giờ)`}
                        </Badge>
                        <Badge
                          variant={
                            r.status === 'approved'
                              ? 'success'
                              : r.status === 'pending'
                              ? 'warning'
                              : r.status === 'rejected'
                              ? 'destructive'
                              : 'default'
                          }
                        >
                          {r.status === 'approved'
                            ? 'Đã duyệt'
                            : r.status === 'pending'
                            ? `Chờ bước ${r.currentStep}/${r.totalSteps} (${
                                ROLE_LABEL[r.currentApproverRole || ''] || ''
                              })`
                            : r.status === 'rejected'
                            ? 'Từ chối'
                            : 'Đã huỷ'}
                        </Badge>
                      </div>

                      <p className="text-slate-600 dark:text-slate-300">
                        <span className="font-medium">
                          {r.startDate}
                          {r.endDate !== r.startDate ? ` → ${r.endDate}` : ''}
                        </span>{' '}
                        — {r.reason}
                      </p>

                      {r.requesterRemainingLeave !== undefined && r.type === 'leave' && (
                        <p className="text-[11px] text-slate-500">
                          Quỹ phép năm còn lại của nhân viên:{' '}
                          <strong className="text-emerald-600 dark:text-emerald-400">
                            {r.requesterRemainingLeave} ngày
                          </strong>
                        </p>
                      )}

                      {r.overlapWarning && (
                        <div className="inline-flex items-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                          <span>{r.overlapWarning}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSelectedReq(r)}
                      className="gap-1.5"
                    >
                      <History className="h-3.5 w-3.5" />
                      <span>Lịch sử duyệt</span>
                    </Button>

                    {!isApprovals &&
                      r.status === 'pending' &&
                      (r.userId === currentUser?.id || r.createdById === currentUser?.id) && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleCancel(r)}
                          className="gap-1 text-rose-600 hover:bg-rose-50 dark:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Huỷ đơn</span>
                        </Button>
                      )}
                  </div>
                </div>

                {/* Inline Approve/Reject bar for pending approvals */}
                {isApprovals && approvalTab === 'pending' && (
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <input
                      type="text"
                      value={comments[r.id] || ''}
                      onChange={(e) =>
                        setComments((prev) => ({ ...prev, [r.id]: e.target.value }))
                      }
                      placeholder="Ghi chú phê duyệt (bắt buộc nếu từ chối)..."
                      className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
                    />
                    <div className="flex items-center gap-2 justify-end">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={submitting}
                        onClick={() => handleDecision(r.id, 'reject')}
                        className="text-rose-600 hover:bg-rose-50 dark:text-rose-400"
                      >
                        <X className="h-3.5 w-3.5 mr-1" />
                        Từ chối
                      </Button>
                      <Button
                        size="sm"
                        variant="primary"
                        disabled={submitting}
                        onClick={() => handleDecision(r.id, 'approve')}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        <Check className="h-3.5 w-3.5 mr-1" />
                        Phê duyệt
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
