import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { getPool, getSqlModule } from '@/lib/db';
import { ROLE_LABEL_VI } from '@/lib/workflow';

export async function POST(req: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const message = String(body.message || '').trim();
    if (!message) {
      return NextResponse.json({ error: 'Vui lòng nhập câu hỏi.' }, { status: 400 });
    }

    const sql = getSqlModule();
    const pool = await getPool();
    const user = auth.user;

    // Gather live user context from SQL Server
    const statsRes = await pool
      .request()
      .input('userId', sql.Int, user.id)
      .query(`
        SELECT
          ISNULL((
            SELECT CAST(SUM(hours_count) AS FLOAT)
            FROM dbo.Requests
            WHERE user_id = @userId AND type = 'overtime' AND status = 'approved'
              AND YEAR(start_date) = YEAR(SYSDATETIME())
              AND MONTH(start_date) = MONTH(SYSDATETIME())
          ), 0) AS ot_month,
          (
            SELECT COUNT(*)
            FROM dbo.Requests
            WHERE user_id = @userId AND status = 'pending'
          ) AS pending_own;
      `);

    const latestRes = await pool
      .request()
      .input('userId', sql.Int, user.id)
      .query(`
        SELECT TOP 5 request_code, type, status, CONVERT(NVARCHAR(10), start_date, 23) AS start_date,
               CONVERT(NVARCHAR(10), end_date, 23) AS end_date,
               CAST(days_count AS FLOAT) AS days_count, CAST(hours_count AS FLOAT) AS hours_count,
               current_step, total_steps
        FROM dbo.Requests
        WHERE user_id = @userId
        ORDER BY created_at DESC;
      `);

    const rulesRes = await pool.request().query(`
      SELECT name, description FROM dbo.WorkflowRules WHERE is_active = 1;
    `);

    const otMonth = Number(statsRes.recordset[0]?.ot_month || 0);
    const pendingOwn = Number(statsRes.recordset[0]?.pending_own || 0);
    const remainingLeave = Math.max(
      0,
      Number((user.annualLeaveTotal - user.annualLeaveUsed).toFixed(1))
    );
    const pendingLeaveDays = user.pendingAnnualLeaveDays || 0;

    // Optional Google Gemini integration when GEMINI_API_KEY is configured
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (apiKey) {
      const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
      const systemContext = `Bạn là Trợ lý AI HRM Pro cho nhân viên ${user.name} (${user.employeeCode}), vai trò ${ROLE_LABEL_VI[user.role]}, phòng ban ${user.department}.
Dữ liệu thực tế từ SQL Server:
- Tổng phép năm: ${user.annualLeaveTotal} ngày, đã dùng: ${user.annualLeaveUsed} ngày, đang chờ duyệt: ${pendingLeaveDays} ngày, còn lại: ${remainingLeave} ngày.
- Giờ tăng ca đã duyệt trong tháng này: ${otMonth}/40 giờ.
- Số đơn của bạn đang chờ duyệt: ${pendingOwn}.
- Số đơn đang chờ bạn phê duyệt (nếu là cấp quản lý): ${user.pendingApprovalsCount}.
- Đơn gần đây: ${JSON.stringify(latestRes.recordset)}
- Quy trình phê duyệt nhiều cấp: ${JSON.stringify(rulesRes.recordset)}
Hãy trả lời ngắn gọn, chính xác, lịch sự bằng tiếng Việt dựa đúng trên số liệu trên.`;

      try {
        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  role: 'user',
                  parts: [{ text: `${systemContext}\n\nCâu hỏi của người dùng: ${message}` }],
                },
              ],
            }),
          }
        );

        if (geminiRes.ok) {
          const data = await geminiRes.json();
          const replyText =
            data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
          if (replyText.trim()) {
            return NextResponse.json({
              reply: replyText.trim(),
              source: 'gemini',
            });
          }
        }
      } catch (e) {
        console.warn('Gemini fallback triggered:', (e as Error).message);
      }
    }

    // Built-in intelligent SQL-Server-grounded HRM assistant
    const q = message.toLowerCase();
    let reply = '';
    let suggestedAction: { label: string; nav: string } | null = null;

    if (q.includes('phép') || q.includes('leave') || q.includes('ngày nghỉ') || q.includes('còn bao nhiêu')) {
      if (q.includes('quy trình') || q.includes('duyệt') || q.includes('cấp')) {
        reply = `Quy trình phê duyệt đơn nghỉ phép nhiều cấp:\n• Nghỉ ≤ 3 ngày: Trưởng phòng (Cấp 1) → HR (Cấp 2).\n• Nghỉ > 3 ngày: Trưởng phòng (Cấp 1) → HR (Cấp 2) → Giám đốc/Admin (Cấp 3).\n\nHiện bạn còn ${remainingLeave} ngày phép năm khả dụng (đã dùng ${user.annualLeaveUsed}/${user.annualLeaveTotal} ngày).`;
      } else if (q.includes('ốm') || q.includes('bảo hiểm') || q.includes('sick')) {
        reply = `Chính sách nghỉ ốm & việc riêng:\n• Nghỉ ốm và nghỉ việc riêng không trừ vào quỹ phép năm (${remainingLeave} ngày phép năm của bạn vẫn giữ nguyên).\n• Bạn cần chọn đúng loại "Nghỉ ốm" khi tạo đơn để HR lưu hồ sơ đối soát BHXH.`;
        suggestedAction = { label: 'Tạo đơn nghỉ phép ngay', nav: 'leave-create' };
      } else {
        reply = `Thông tin quỹ phép năm của ${user.name} (${user.employeeCode}):\n• Tổng hạn mức năm: ${user.annualLeaveTotal} ngày\n• Đã sử dụng: ${user.annualLeaveUsed} ngày\n• Đang chờ duyệt: ${pendingLeaveDays} ngày\n• Số ngày phép còn lại: ${remainingLeave} ngày`;
        suggestedAction = { label: 'Tạo đơn nghỉ phép', nav: 'leave-create' };
      }
    } else if (q.includes('tăng ca') || q.includes('overtime') || q.includes('ot')) {
      if (q.includes('quy trình') || q.includes('cấp') || q.includes('duyệt')) {
        reply = `Quy trình phê duyệt tăng ca (OT):\n• OT ≤ 4 giờ/ngày: Trưởng phòng (Cấp 1) → HR đối soát (Cấp 2).\n• OT > 4 giờ/ngày: Trưởng phòng (Cấp 1) → HR (Cấp 2) → Giám đốc phê duyệt (Cấp 3).\n• Định mức tối đa: 40 giờ/tháng (bạn đã dùng ${otMonth}h trong tháng này).`;
      } else {
        reply = `Thống kê tăng ca tháng này của bạn:\n• Giờ OT đã duyệt: ${otMonth} giờ / 40 giờ tối đa\n• Hạn mức còn lại trong tháng: ${Math.max(0, 40 - otMonth).toFixed(1)} giờ`;
        suggestedAction = { label: 'Đăng ký tăng ca', nav: 'overtime-create' };
      }
    } else if (q.includes('đơn') || q.includes('trạng thái') || q.includes('duyệt') || q.includes('chờ')) {
      const latest = latestRes.recordset
        .slice(0, 3)
        .map(
          (r: Record<string, unknown>) =>
            `• #${r.request_code} (${r.type === 'leave' ? `Nghỉ ${r.days_count} ngày` : `OT ${r.hours_count}h`}): ${String(r.status).toUpperCase()} (Bước ${r.current_step}/${r.total_steps})`
        )
        .join('\n');
      reply = `Bạn đang có ${pendingOwn} đơn cá nhân chờ duyệt${
        user.pendingApprovalsCount > 0
          ? ` và ${user.pendingApprovalsCount} đơn chờ bạn phê duyệt`
          : ''
      }.\n\nCác đơn gần nhất:\n${latest || '• Chưa có đơn nào.'}`;
      if (user.pendingApprovalsCount > 0) {
        suggestedAction = { label: 'Đi tới hàng đợi phê duyệt', nav: 'approvals' };
      }
    } else if (q.includes('tạo')) {
      reply = `Bạn có thể tạo đơn nghỉ phép hoặc đăng ký tăng ca trực tiếp trên hệ thống. Hệ thống sẽ tự kiểm tra trùng lịch, số ngày phép còn lại và định tuyến phê duyệt nhiều cấp.`;
      suggestedAction = { label: 'Tạo đơn nghỉ phép', nav: 'leave-create' };
    } else {
      reply = `Xin chào ${user.name}! Dữ liệu hiện tại của bạn từ SQL Server:\n• Phép năm còn lại: ${remainingLeave}/${user.annualLeaveTotal} ngày\n• Giờ tăng ca tháng này: ${otMonth}/40 giờ\n• Đơn cá nhân đang chờ duyệt: ${pendingOwn}\n${
        user.pendingApprovalsCount > 0
          ? `• Đơn chờ bạn duyệt: ${user.pendingApprovalsCount}\n`
          : ''
      }\nBạn có thể hỏi tôi về: "Số ngày phép còn lại", "Quy trình phê duyệt tăng ca", "Trạng thái đơn của tôi", hoặc "Chính sách nghỉ ốm".`;
    }

    return NextResponse.json({
      reply,
      source: 'hrm-sql-assistant',
      suggestedAction,
    });
  } catch (err) {
    console.error('Chatbot error:', err);
    return NextResponse.json({ error: 'Không thể xử lý yêu cầu Chatbot.' }, { status: 500 });
  }
}
