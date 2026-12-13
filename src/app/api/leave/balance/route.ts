import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const total = auth.user.annualLeaveTotal;
  const used = auth.user.annualLeaveUsed;
  const pending = auth.user.pendingAnnualLeaveDays || 0;
  const remaining = Math.max(0, Number((total - used).toFixed(1)));
  const availableToRequest = Math.max(0, Number((total - used - pending).toFixed(1)));

  return NextResponse.json({
    annualLeaveTotal: total,
    annualLeaveUsed: used,
    pendingAnnualLeaveDays: pending,
    remainingLeaveDays: remaining,
    availableToRequest,
  });
}
