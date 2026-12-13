import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { getPool, getSqlModule } from '@/lib/db';

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const sql = getSqlModule();
  const pool = await getPool();

  const res = await pool
    .request()
    .input('userId', sql.Int, auth.user.id)
    .query(`
      SELECT TOP 20
        id, type, title, message, related_request_id, is_read, created_at
      FROM dbo.Notifications
      WHERE user_id = @userId
      ORDER BY created_at DESC, id DESC;
    `);

  const items = res.recordset.map((n: Record<string, unknown>) => ({
    id: Number(n.id),
    type: String(n.type),
    title: String(n.title),
    message: String(n.message),
    relatedRequestId: n.related_request_id ? Number(n.related_request_id) : null,
    isRead: Boolean(n.is_read),
    createdAt: n.created_at instanceof Date ? n.created_at.toISOString() : String(n.created_at),
  }));

  return NextResponse.json({
    items,
    unreadCount: items.filter((i: { isRead: boolean }) => !i.isRead).length,
  });
}
