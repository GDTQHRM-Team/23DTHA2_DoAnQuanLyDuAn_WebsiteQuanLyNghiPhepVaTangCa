'use client';

import React, { useState } from 'react';
import { useUserRole } from '@/context/UserRoleContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Layers, Lock, Mail, Database, ShieldCheck, LogIn } from 'lucide-react';

const DEMO_ACCOUNTS = [
  {
    roleLabel: 'Nhân viên (Employee)',
    name: 'Nguyễn Văn An',
    email: 'nguyen.van.an@enterprise.vn',
    badge: 'primary' as const,
  },
  {
    roleLabel: 'Trưởng phòng (Manager)',
    name: 'Trần Thị Mai',
    email: 'tran.thi.mai@enterprise.vn',
    badge: 'warning' as const,
  },
  {
    roleLabel: 'Nhân sự (HR)',
    name: 'Lê Hoàng Phúc',
    email: 'le.hoang.phuc@enterprise.vn',
    badge: 'info' as const,
  },
  {
    roleLabel: 'Giám đốc / Admin',
    name: 'Phạm Minh Đức',
    email: 'pham.minh.duc@enterprise.vn',
    badge: 'success' as const,
  },
];

export function LoginView() {
  const { login } = useUserRole();
  const [email, setEmail] = useState('nguyen.van.an@enterprise.vn');
  const [password, setPassword] = useState('123456');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const res = await login(email, password);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || 'Đăng nhập thất bại.');
    }
  };

  const quickLogin = async (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('123456');
    setError('');
    setSubmitting(true);
    const res = await login(demoEmail, '123456');
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || 'Đăng nhập thất bại.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/60 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-5 gap-6 items-stretch">
        {/* Left: Login Form */}
        <Card className="lg:col-span-3 shadow-xl border-slate-200/80 dark:border-slate-800">
          <CardHeader className="space-y-2 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-700 to-blue-500 text-white shadow-md shadow-blue-500/25">
                <Layers className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="text-xl font-bold">HRM Pro — Đăng nhập hệ thống</CardTitle>
                <CardDescription>
                  Quản lý Nghỉ phép & Tăng ca • Phê duyệt nhiều cấp
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Email doanh nghiệp
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email@enterprise.vn"
                    className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Mật khẩu
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••"
                    className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300">
                  {error}
                </div>
              )}

              <Button type="submit" variant="primary" className="w-full gap-2" disabled={submitting}>
                <LogIn className="h-4 w-4" />
                <span>{submitting ? 'Đang xác thực SQL Server...' : 'Đăng nhập'}</span>
              </Button>
            </form>

            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
              <span className="flex items-center gap-1.5">
                <Database className="h-3.5 w-3.5 text-emerald-500" />
                SQL Server Express (`HRM_LeaveOvertime`)
              </span>
              <span className="flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-blue-500" />
                HttpOnly Signed Session
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Right: Demo Quick Login Accounts */}
        <Card className="lg:col-span-2 bg-slate-900 text-white border-slate-800 shadow-xl">
          <CardHeader>
            <CardTitle className="text-base text-white">Tài khoản Demo (4 vai trò)</CardTitle>
            <CardDescription className="text-slate-400">
              Mật khẩu mặc định: <code className="text-amber-300 font-semibold">123456</code>. Bấm để đăng nhập nhanh và kiểm thử phân quyền.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                disabled={submitting}
                onClick={() => quickLogin(acc.email)}
                className="w-full text-left rounded-xl border border-slate-800 bg-slate-800/60 p-3 transition-all hover:border-blue-500/60 hover:bg-slate-800 disabled:opacity-50"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-semibold text-white">{acc.name}</span>
                  <Badge variant={acc.badge} size="sm">
                    {acc.roleLabel}
                  </Badge>
                </div>
                <p className="text-[11px] text-slate-400 truncate">{acc.email}</p>
              </button>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
