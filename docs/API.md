# Tài liệu API — Hệ thống Quản lý Nghỉ phép & Tăng ca (HRM Pro)

Base URL: `http://localhost:3000/api`  
Database: SQL Server (`HRM_LeaveOvertime`)  
Xác thực: HttpOnly Cookie `hrm_session` (HMAC-SHA256 signed token). Các API nghiệp vụ yêu cầu đăng nhập (`401` nếu chưa đăng nhập, `403` nếu không đủ quyền).

---

## 1. Hệ thống & Xác thực (Authentication)

### `GET /api/health`
Kiểm tra kết nối SQL Server.
- **Response `200`**:
```json
{
  "status": "ok",
  "database": {
    "serverName": "Quan\\SQLEXPRESS",
    "databaseName": "HRM_LeaveOvertime",
    "serverTime": "2026-12-13T17:30:00.000Z"
  }
}
```

### `POST /api/auth/login`
Đăng nhập bằng email và mật khẩu, tạo cookie phiên `hrm_session`.
- **Body**:
```json
{
  "email": "nguyen.van.an@enterprise.vn",
  "password": "123456"
}
```
- **Response `200`**: `{ "user": { "id": 1, "employeeCode": "EMP-1042", "role": "employee", ... } }`
- **Response `401`**: Sai email hoặc mật khẩu.

### `POST /api/auth/logout`
Đăng xuất, xoá cookie `hrm_session`.
- **Response `200`**: `{ "ok": true }`

### `GET /api/auth/me`
Lấy thông tin tài khoản hiện tại kèm số ngày phép còn lại, số đơn chờ duyệt và số thông báo chưa đọc.
- **Response `200`**: `{ "user": { ... } }`
- **Response `401`**: `{ "user": null }`

---

## 2. Dashboard

### `GET /api/dashboard`
Trả về số liệu thống kê và hàng đợi theo vai trò của người dùng đang đăng nhập (`employee`, `manager`, `hr`, `admin`).
- **Response `200`**:
  - `employee`: `employeeStats`, `recentRequests`
  - `manager`: `employeeStats`, `managerStats`, `pendingQueue` (có `overlapWarning`)
  - `hr`: `employeeStats`, `hrStats`, `departmentBreakdown`
  - `admin`: `employeeStats`, `adminStats`, `workflows`, `roleDistribution`

---

## 3. API Nghỉ phép (Leave)

### `GET /api/leave?status=pending|approved|rejected|cancelled`
Lấy danh sách đơn nghỉ phép của người dùng hiện tại, kèm `steps` (các cấp duyệt) và `history` (lịch sử phê duyệt).

### `POST /api/leave`
Tạo đơn nghỉ phép mới.
- **Validation**:
  - `endDate >= startDate`
  - Không trùng ngày với đơn nghỉ phép `pending` hoặc `approved` đã có
  - Nếu `leaveType = "annual"`, kiểm tra `annualLeaveTotal - annualLeaveUsed - pendingAnnualDays >= daysCount`
- **Luồng phê duyệt tự động**:
  - Nghỉ `<= 3` ngày: `manager` → `hr`
  - Nghỉ `> 3` ngày: `manager` → `hr` → `admin`
- **Body**:
```json
{
  "leaveType": "annual",
  "startDate": "2026-12-28",
  "endDate": "2026-12-29",
  "isHalfDay": false,
  "reason": "Việc gia đình"
}
```
- **Response `201`**: `{ "item": { ... } }`

### `GET /api/leave/balance`
Lấy chi tiết quỹ phép năm của tài khoản đang đăng nhập.
- **Response `200`**:
```json
{
  "annualLeaveTotal": 14,
  "annualLeaveUsed": 2,
  "pendingAnnualLeaveDays": 2,
  "remainingLeaveDays": 12,
  "availableToRequest": 10
}
```

### `PATCH /api/leave/:id/cancel`
Huỷ đơn nghỉ phép đang ở trạng thái `pending` của chính chủ và ghi nhận vào `ApprovalHistory`.

---

## 4. API Tăng ca (Overtime)

### `GET /api/overtime?scope=mine|team|all`
Lấy danh sách đơn tăng ca (`team` dành cho `manager`, `all` dành cho `hr`/`admin`).

### `POST /api/overtime`
Đăng ký tăng ca cho bản thân hoặc cho thành viên trong phòng ban (khi `manager` truyền `targetUserId`).
- **Validation**:
  - `hours` từ `0.5` đến `12`
  - Tổng giờ OT trong tháng (đã duyệt + đang chờ) không vượt quá `40` giờ
- **Luồng phê duyệt tự động**:
  - OT `<= 4` giờ: `manager` → `hr`
  - OT `> 4` giờ: `manager` → `hr` → `admin`
- **Body**:
```json
{
  "date": "2026-12-20",
  "hours": 3.5,
  "reason": "Triển khai bản vá hệ thống",
  "targetUserId": 1
}
```
- **Response `201`**: `{ "item": { ... } }`

### `PATCH /api/overtime/:id/cancel`
Huỷ đơn tăng ca đang `pending`.

---

## 5. API Phê duyệt nhiều cấp & Lịch sử (Approvals & History)

### `GET /api/approvals`
**Quyền**: `manager`, `hr`, `admin`  
Lấy danh sách đơn đang chờ phê duyệt đúng tại bước của vai trò hiện tại (`manager` chỉ thấy đơn của phòng ban mình), kèm cảnh báo trùng lịch nghỉ (`overlapWarning`) và số phép còn lại (`requesterRemainingLeave`).

### `POST /api/approvals/:id/decision`
**Quyền**: `manager`, `hr`, `admin`  
Phê duyệt hoặc từ chối đơn tại bước hiện tại (chạy trong SQL Server Transaction):
- Nếu `approve` và chưa phải bước cuối: chuyển `current_step` sang bước kế tiếp và tạo thông báo cho người tạo + cấp duyệt kế tiếp.
- Nếu `approve` ở bước cuối: chuyển trạng thái đơn thành `approved`; nếu là nghỉ phép năm (`leaveType = "annual"`), cộng `days_count` vào `Users.annual_leave_used`.
- Nếu `reject`: chuyển trạng thái đơn thành `rejected` (bắt buộc nhập `comment`).
- Luôn ghi log vào `ApprovalHistory`.
- **Body**:
```json
{
  "action": "approve",
  "comment": "Đồng ý phê duyệt"
}
```

### `GET /api/approvals/history`
**Quyền**: `manager`, `hr`, `admin`  
Lấy danh sách các đơn cùng toàn bộ các bước và lịch sử phê duyệt.

### `GET /api/requests/:id/history`
Lấy chi tiết đơn, tiến trình các cấp (`steps`) và nhật ký phê duyệt (`history`).

---

## 6. Thông báo, Nhân sự & Chatbot AI

### `GET /api/notifications`
Lấy tối đa 20 thông báo mới nhất của người dùng hiện tại và `unreadCount`.

### `PATCH /api/notifications/read`
Đánh dấu đã đọc 1 thông báo (`{ "id": 5 }`) hoặc toàn bộ thông báo (`{}`).

### `GET /api/users`
**Quyền**: `manager`, `hr`, `admin`  
Lấy danh sách nhân viên trong phòng ban (với `manager`) hoặc toàn công ty (với `hr`/`admin`).

### `POST /api/chatbot`
Hỏi đáp trợ lý AI HRM dựa trên dữ liệu thực tế từ SQL Server của người dùng (ngày phép còn lại, giờ OT tháng này, trạng thái đơn, quy trình phê duyệt). Hỗ trợ Google Gemini API nếu cấu hình `GEMINI_API_KEY` trong `.env.local`.
- **Body**: `{ "message": "Tôi còn bao nhiêu ngày phép?" }`
- **Response `200`**: `{ "reply": "...", "source": "hrm-sql-assistant", "suggestedAction": { "label": "...", "nav": "..." } }`
