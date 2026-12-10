'use client';

import React, { useState } from 'react';
import { useUserRole } from '@/context/UserRoleContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { UserRole } from '@/types/user';

interface LeaveRequest {
  id: number; userId: string; userName: string; type: 'leave' | 'overtime';
  start: string; end: string; hours: number; reason: string;
  chain: UserRole[]; step: number; status: 'pending' | 'approved' | 'rejected';
}

const KEY = 'hrm_requests';
const ROLE = { employee: 'Nhân viên', manager: 'Trưởng phòng', hr: 'Nhân sự', admin: 'Giám đốc' };
const STATUS = { pending: 'Chờ duyệt', approved: 'Đã duyệt', rejected: 'Từ chối' };
const input = 'w-full rounded-lg border border-slate-300 bg-transparent p-2 text-sm dark:border-slate-700';
const days = (a: string, b: string) => (Date.parse(b) - Date.parse(a)) / 86400000 + 1;

// Trưởng phòng -> Nhân sự -> Giám đốc (chỉ khi nghỉ > 3 ngày)
function chainFor(role: UserRole, long: boolean): UserRole[] {
  const chain: UserRole[] = long ? ['manager', 'hr', 'admin'] : ['manager', 'hr'];
  const rest = chain.slice(chain.indexOf(role) + 1);
  return rest.length ? rest : ['admin'];
}

function load(): LeaveRequest[] {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
}

export function RequestModule({ view }: { view: string }) {
  const { currentUser, currentRole } = useUserRole();
  const [items, setItems] = useState<LeaveRequest[]>(load);
  const [message, setMessage] = useState('');
  const type = view.startsWith('overtime') ? 'overtime' : 'leave';
  const approving = view.startsWith('approval') || view === 'overtime-team';

  const save = (next: LeaveRequest[]) => {
    setItems(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  };

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const start = String(f.get('start'));
    const end = type === 'leave' ? String(f.get('end')) : start;
    const reason = String(f.get('reason')).trim();
    const overlap = type === 'leave' && items.some((r) => r.userId === currentUser.id &&
      r.type === 'leave' && r.status !== 'rejected' && r.start <= end && r.end >= start);
    if (end < start) return setMessage('Ngày kết thúc phải từ ngày bắt đầu trở đi.');
    if (!reason) return setMessage('Hãy nhập lý do.');
    if (overlap) return setMessage('Bạn đã có đơn nghỉ trùng ngày.');
    save([{ id: Date.now(), userId: currentUser.id, userName: currentUser.name, type, start, end,
      hours: Number(f.get('hours') || 0), reason, step: 0, status: 'pending',
      chain: chainFor(currentRole, type === 'leave' && days(start, end) > 3) }, ...items]);
    form.reset();
    setMessage('Đã gửi đơn.');
  };

  const decide = (id: number, ok: boolean) => save(items.map((r) => {
    if (r.id !== id) return r;
    if (!ok) return { ...r, status: 'rejected' };
    return r.step + 1 === r.chain.length ? { ...r, status: 'approved' } : { ...r, step: r.step + 1 };
  }));

  const list = items.filter((r) => approving
    ? r.status === 'pending' && r.chain[r.step] === currentRole && r.userId !== currentUser.id
    : r.userId === currentUser.id && r.type === type);

  return (
    <div className="space-y-6">
      {!approving && (
        <Card>
          <CardHeader><CardTitle>{type === 'leave' ? 'Tạo đơn nghỉ phép' : 'Đăng ký tăng ca'}</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={submit} className="max-w-md space-y-3">
              <label className="block text-sm">{type === 'leave' ? 'Từ ngày' : 'Ngày'}
                <input className={input} type="date" name="start" required /></label>
              {type === 'leave' ? (
                <label className="block text-sm">Đến ngày<input className={input} type="date" name="end" required /></label>
              ) : (
                <label className="block text-sm">Số giờ
                  <input className={input} type="number" name="hours" min="0.5" max="12" step="0.5" required /></label>
              )}
              <label className="block text-sm">Lý do<input className={input} name="reason" required /></label>
              <Button type="submit" variant="primary">Gửi đơn</Button>
              <p role="status" className="text-sm">{message}</p>
            </form>
          </CardContent>
        </Card>
      )}
      <Card>
        <CardHeader><CardTitle>{approving ? 'Đơn chờ bạn duyệt' : 'Đơn của tôi'}</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm">
          {list.length === 0 && <p>Chưa có đơn nào.</p>}
          {list.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 border-b pb-3 dark:border-slate-800">
              <div>
                <p className="font-semibold">{r.userName}: {r.type === 'leave'
                  ? `nghỉ ${r.start} đến ${r.end}` : `tăng ca ${r.hours} giờ ngày ${r.start}`}</p>
                <p>{r.reason}</p>
                <p className="text-slate-500">{STATUS[r.status]}{r.status === 'pending' && `: ${ROLE[r.chain[r.step]]}`}</p>
              </div>
              {approving && (
                <div className="flex gap-2">
                  <Button size="sm" variant="primary" onClick={() => decide(r.id, true)}>Duyệt</Button>
                  <Button size="sm" variant="outline" onClick={() => decide(r.id, false)}>Từ chối</Button>
                </div>
              )}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
