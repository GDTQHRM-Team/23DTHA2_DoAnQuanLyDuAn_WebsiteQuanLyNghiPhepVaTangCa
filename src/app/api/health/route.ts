import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';

export async function GET() {
  try {
    const pool = await getPool();
    const res = await pool.request().query(`
      SELECT @@SERVERNAME AS serverName, DB_NAME() AS databaseName, SYSDATETIME() AS serverTime;
    `);
    return NextResponse.json({
      status: 'ok',
      database: res.recordset[0],
    });
  } catch (err) {
    return NextResponse.json(
      { status: 'error', message: (err as Error).message },
      { status: 500 }
    );
  }
}
