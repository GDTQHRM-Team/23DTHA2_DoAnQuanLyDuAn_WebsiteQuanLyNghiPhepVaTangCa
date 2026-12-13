# HRM Pro — Website Quản lý Nghỉ phép & Tăng ca (SQL Server)

Hệ thống quản lý nghỉ phép và tăng ca doanh nghiệp với quy trình phê duyệt nhiều cấp, phân quyền 4 vai trò (`Employee`, `Manager`, `HR`, `Admin`), thông báo thời gian thực và Chatbot AI kết nối trực tiếp cơ sở dữ liệu **SQL Server**.

## Tính năng chính
- **Xác thực & Phân quyền (RBAC)**: Đăng nhập/đăng xuất bằng session cookie ký HMAC-SHA256, mật khẩu hash `scrypt` lưu trong SQL Server. Phân quyền chặt chẽ ở cả UI và REST API cho 4 vai trò: `employee`, `manager`, `hr`, `admin`.
- **Dashboard theo vai trò**: Thống kê trực tiếp từ SQL Server (ngày phép còn lại, giờ tăng ca tháng, hàng đợi phê duyệt + cảnh báo trùng lịch phòng ban, tổng hợp theo phòng ban + xuất CSV, cấu hình quy trình).
- **Module Nghỉ phép**: Tạo đơn (phép năm, nghỉ ốm, việc riêng, không lương, nghỉ nửa ngày), kiểm tra trùng lịch, kiểm tra và tự động trừ quỹ phép năm khi duyệt cấp cuối, huỷ đơn chờ duyệt.
- **Module Tăng ca (OT)**: Đăng ký OT cá nhân, Trưởng phòng đăng ký OT cho thành viên nhóm, kiểm soát giới hạn 40 giờ/tháng.
- **Phê duyệt nhiều cấp & Lịch sử**: Định tuyến tự động 2 cấp (`Trưởng phòng → HR`) hoặc 3 cấp (`Trưởng phòng → HR → Giám đốc/Admin`) khi nghỉ > 3 ngày hoặc OT > 4 giờ. Lưu đầy đủ `ApprovalSteps` và `ApprovalHistory` trong Transaction SQL Server.
- **Thông báo & Chatbot AI**: Thông báo lưu SQL Server tự động sinh khi tạo/duyệt/từ chối đơn. Chatbot AI trả lời theo dữ liệu thực tế của tài khoản từ SQL Server (tùy chọn tích hợp thêm `GEMINI_API_KEY`).

## Yêu cầu môi trường
- Node.js >= 20
- Microsoft SQL Server / SQL Server Express (`.\SQLEXPRESS`) + `ODBC Driver 17 for SQL Server`

## Cài đặt & Khởi chạy Demo

1. **Cài đặt thư viện**:
   ```bash
   npm install
   ```

2. **Cấu hình kết nối SQL Server** trong `.env.local` (đã cấu hình sẵn cho Windows Authentication với `.\SQLEXPRESS`):
   ```env
   DB_DRIVER=msnodesqlv8
   DB_SERVER=.\SQLEXPRESS
   DB_NAME=HRM_LeaveOvertime
   DB_ODBC_DRIVER=ODBC Driver 17 for SQL Server
   ```

3. **Khởi tạo Database & Dữ liệu mẫu trên SQL Server**:
   ```bash
   npm run db:setup
   ```

4. **Chạy ứng dụng**:
   ```bash
   npm run dev
   ```
   Truy cập `http://localhost:3000`.

## Tài khoản Demo (Mật khẩu chung: `123456`)
| Vai trò | Họ tên | Email |
| :--- | :--- | :--- |
| Nhân viên (`employee`) | Nguyễn Văn An | `nguyen.van.an@enterprise.vn` |
| Trưởng phòng (`manager`) | Trần Thị Mai | `tran.thi.mai@enterprise.vn` |
| Nhân sự (`hr`) | Lê Hoàng Phúc | `le.hoang.phuc@enterprise.vn` |
| Giám đốc / Admin (`admin`) | Phạm Minh Đức | `pham.minh.duc@enterprise.vn` |

## Tài liệu API
Xem chi tiết tất cả endpoint tại [docs/API.md](./docs/API.md).
