import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { getPool, getSqlModule } from '@/lib/db';

export async function PATCH(req: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const body = await req.json().catch(() => ({}));
  const notificationId = body.id ? Number(body.id) : null;

  const sql = getSqlModule();
  const pool = await getPool();

  if (notificationId && Number.isInteger(notificationId)) {
    await pool
      .request()
      .input('id', sql.Int, notificationId)
      .input('userId', sql.Int, auth.user.id)
      .query(`
        UPDATE dbo.Notifications
        SET is_read = 1
        WHERE id = @id AND user_id = @userId;
      `);
  } else {
    await pool
      .request()
      .input('userId', sql.Int, auth.user.id)
      .query(`
        UPDATE dbo.Notifications
        SET is_read = 1
        WHERE user_id = @userId AND is_read = 0;
      `);
  }

  return NextResponse.json({ ok: true });
}
