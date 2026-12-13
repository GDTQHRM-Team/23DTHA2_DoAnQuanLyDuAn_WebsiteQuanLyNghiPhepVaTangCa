import { NextResponse } from 'next/server';
import { getPool, getSqlModule } from '@/lib/db';
import {
  getUserProfileById,
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifyPassword,
} from '@/lib/auth';
import { UserRole } from '@/types/user';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Vui lòng nhập đầy đủ email và mật khẩu.' },
        { status: 400 }
      );
    }

    const sql = getSqlModule();
    const pool = await getPool();
    const result = await pool
      .request()
      .input('email', sql.NVarChar(150), email)
      .query(`
        SELECT id, password_hash, role, is_active
        FROM dbo.Users
        WHERE LOWER(email) = @email;
      `);

    const row = result.recordset[0];
    if (!row || !row.is_active || !verifyPassword(password, row.password_hash)) {
      return NextResponse.json(
        { error: 'Email hoặc mật khẩu không chính xác.' },
        { status: 401 }
      );
    }

    const user = await getUserProfileById(Number(row.id));
    if (!user) {
      return NextResponse.json(
        { error: 'Không thể tải thông tin tài khoản.' },
        { status: 500 }
      );
    }

    const token = signSessionToken(user.id, row.role as UserRole);
    const res = NextResponse.json({ user });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json(
      { error: 'Lỗi hệ thống khi đăng nhập.' },
      { status: 500 }
    );
  }
}
