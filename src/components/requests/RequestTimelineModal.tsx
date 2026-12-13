'use client';

import React from 'react';
import { HrmRequestDTO } from '@/types/user';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { X, CheckCircle2, Clock, XCircle, CircleDot, History } from 'lucide-react';

const ROLE_LABEL: Record<string, string> = {
  employee: 'Nhân viên',
  manager: 'Trưởng phòng',
  hr: 'Nhân sự (HR)',
  admin: 'Giám đốc / Admin',
};

const ACTION_LABEL: Record<string, string> = {
  submitted: 'Đã nộp đơn',
  approved: 'Đã phê duyệt',
  rejected: 'Đã từ chối',
  cancelled: 'Đã huỷ đơn',
};

const LEAVE_LABEL: Record<string, string> = {
  annual: 'Nghỉ phép năm',
  sick: 'Nghỉ ốm',
  personal: 'Nghỉ việc riêng',
  unpaid: 'Nghỉ không lương',
};

export function RequestTimelineModal({
  request,
  onClose,
}: {
  request: HrmRequestDTO;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-blue-600 dark:text-blue-400">
                #{request.requestCode}
              </span>
              <Badge
                variant={
                  request.status === 'approved'
                    ? 'success'
                    : request.status === 'pending'
                    ? 'warning'
                    : request.status === 'rejected'
                    ? 'destructive'
                    : 'default'
                }
              >
                {request.status === 'approved'
                  ? 'Đã duyệt'
                  : request.status === 'pending'
                  ? 'Chờ duyệt'
                  : request.status === 'rejected'
                  ? 'Từ chối'
                  : 'Đã huỷ'}
              </Badge>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {request.userName} ({request.employeeCode}) • {request.departmentName}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-5 text-xs">
          {/* Request Summary */}
          <div className="rounded-xl bg-slate-50 p-4 border border-slate-200/70 dark:bg-slate-800/50 dark:border-slate-800 space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-500">Loại đơn:</span>
              <span className="font-semibold text-slate-900 dark:text-white">
                {request.type === 'leave'
                  ? LEAVE_LABEL[request.leaveType || 'annual']
                  : 'Đăng ký tăng ca (OT)'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Thời gian:</span>
              <span className="font-semibold text-slate-900 dark:text-white">
                {request.type === 'leave'
                  ? `${request.startDate} → ${request.endDate} (${request.daysCount} ngày)`
                  : `${request.startDate} (${request.hoursCount} giờ)`}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-500 shrink-0">Lý do:</span>
              <span className="text-right text-slate-700 dark:text-slate-300">{request.reason}</span>
            </div>
          </div>

          {/* Multi-level Approval Stepper */}
          <div>
            <h4 className="font-semibold text-slate-900 dark:text-white mb-3">
              Quy trình phê duyệt nhiều cấp ({request.totalSteps} cấp)
            </h4>
            <div className="space-y-2.5">
              {(request.steps || []).map((step) => (
                <div
                  key={step.id}
                  className="flex items-start gap-3 rounded-xl border border-slate-200/80 p-3 dark:border-slate-800"
                >
                  <div className="mt-0.5 shrink-0">
                    {step.status === 'approved' ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    ) : step.status === 'rejected' ? (
                      <XCircle className="h-4 w-4 text-rose-500" />
                    ) : step.status === 'pending' ? (
                      <Clock className="h-4 w-4 text-amber-500" />
                    ) : (
                      <CircleDot className="h-4 w-4 text-slate-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        Cấp {step.stepOrder}: {ROLE_LABEL[step.approverRole] || step.approverRole}
                      </span>
                      <Badge
                        variant={
                          step.status === 'approved'
                            ? 'success'
                            : step.status === 'rejected'
                            ? 'destructive'
                            : step.status === 'pending'
                            ? 'warning'
                            : 'default'
                        }
                        size="sm"
                      >
                        {step.status === 'approved'
                          ? 'Đã duyệt'
                          : step.status === 'rejected'
                          ? 'Từ chối'
                          : step.status === 'pending'
                          ? 'Đang chờ xử lý'
                          : step.status === 'skipped'
                          ? 'Bỏ qua'
                          : 'Chờ bước trước'}
                      </Badge>
                    </div>
                    {step.approverName && (
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Người xử lý: <span className="font-medium">{step.approverName}</span>
                        {step.actedAt && ` • ${new Date(step.actedAt).toLocaleString('vi-VN')}`}
                      </p>
                    )}
                    {step.comment && (
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 italic">
                        &quot;{step.comment}&quot;
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Audit History Timeline */}
          <div>
            <h4 className="font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-1.5">
              <History className="h-4 w-4 text-blue-600" />
              <span>Lịch sử phê duyệt chi tiết</span>
            </h4>
            <div className="border-l-2 border-slate-200 dark:border-slate-700 ml-2 pl-4 space-y-3">
              {(request.history || []).map((h) => (
                <div key={h.id} className="relative">
                  <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-blue-600 ring-4 ring-white dark:ring-slate-900" />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {h.actorName} ({ROLE_LABEL[h.actorRole] || h.actorRole}) —{' '}
                      <span className="text-blue-600 dark:text-blue-400">
                        {ACTION_LABEL[h.action] || h.action}
                      </span>
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {new Date(h.createdAt).toLocaleString('vi-VN')}
                    </span>
                  </div>
                  {h.comment && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {h.comment}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 px-5 py-3 flex justify-end dark:border-slate-800">
          <Button variant="outline" size="sm" onClick={onClose}>
            Đóng
          </Button>
        </div>
      </div>
    </div>
  );
}
