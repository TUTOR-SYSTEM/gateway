# Thông báo

[← Mục lục](../spec-index.md) · Service: `third` · Yêu cầu: NTF-1..NTF-4 trong [SPEC.md](../SPEC.md) · Review code: [17](feature.md)

## Mục tiêu

Báo cho đúng người khi có việc liên quan, và dẫn thẳng tới màn hình cần xử lý.

## Vai trò và phạm vi

Mỗi người đọc, đánh dấu và xóa thông báo của mình. ADMIN gửi được mọi loại. TUTOR chỉ gửi loại `TUTOR`, `STUDENT` cho lớp hoặc học sinh mình dạy.

## Màn hình

`/notifications` và `/notifications/[id]`.

## API

| Method | Đường dẫn | Quyền ở gateway | RPC |
|---|---|---|---|
| POST | `/notifications` | ADMIN, TUTOR | `notification.create` |
| GET | `/notifications` | Đã đăng nhập | `notification.getAll` |
| PATCH | `/notifications/read-all` | Đã đăng nhập | `notification.markAllAsRead` |
| GET | `/notifications/:id` | Đã đăng nhập | `notification.getById` |
| PATCH | `/notifications/:id/read` | Đã đăng nhập | `notification.markAsRead` |
| DELETE | `/notifications/:id` | Đã đăng nhập | `notification.delete` |

## Dữ liệu vào

| Trường | Quy tắc |
|---|---|
| `type` | `SYSTEM`, `TUITION`, `STUDENT` hoặc `TUTOR` |
| `title` | Bắt buộc, 1–255 ký tự |
| `content` | Bắt buộc |
| `subContent` | Tối đa 255 ký tự |
| `userId`, `classId`, `studentId` | Chọn người nhận; UUID |
| `redirectUrl` | Đường dẫn nội bộ, hoặc `https` thuộc danh sách máy chủ cho phép |
| `actionLabel`, `actionType` | Tối đa 100 ký tự; `VIEW`, `CONTACT`, `PAYMENT` hoặc `UPDATE` |
| `metadata` | Tối đa 10.000 ký tự khi chuyển thành JSON |

Danh sách nhận `page`, `limit`, `search`, `type`, `isRead`.

## Sự kiện tự động

| Sự kiện | Học sinh | Phụ huynh | Gia sư |
|---|---|---|---|
| Tài khoản được tạo | Có | Có | Có |
| Học sinh vào lớp | Có | Có | Có |
| Gia sư được phân công lớp | | | Có |
| Buổi mới, hủy, hoãn, đổi giờ hoặc địa điểm | Có | Chờ Q6 | |
| Bài mới, đã chấm, yêu cầu làm lại | Có | Chờ Q6 | |
| Học sinh nộp bài | | | Có |
| Học phí mới hoặc quá hạn | Thiếu | Thiếu | |

## Quy tắc nghiệp vụ

1. Một lần gửi tới tối đa 500 người.
2. Gửi cho lớp thì mỗi học sinh có một dòng riêng, trạng thái đọc độc lập.
3. Lỗi gửi thông báo không làm hỏng thao tác chính, ví dụ yêu cầu nộp lại bài.
4. Đánh dấu đã đọc lần hai không đổi thời điểm đọc đầu tiên.
5. Người khác mở thông báo không phải của mình thì nhận 404.

## Mã lỗi

| HTTP | Mã trong code | Nội dung |
|---|---|---|
| 400 | `CLASS_ID_NOT_VALID` | classId không hợp lệ |
| 400 | `STUDENT_ID_NOT_VALID` | studentId không hợp lệ |
| 400 | `USER_ID_NOT_VALID` | userId không hợp lệ |
| 403 | `PERMISSION_DENIED` | Bạn không có quyền truy cập tài nguyên này |
| 404 | `NOTIFICATION_NOT_FOUND` | Không tìm thấy thông báo |

## Tiêu chí nghiệm thu

| # | Khi | Thì | Hiện trạng |
|---|---|---|---|
| 1 | Mở thông báo của người khác bằng ID | Nhận 404 | Đạt |
| 2 | TUTOR gửi cho lớp không dạy | Nhận 403 | Đạt |
| 3 | `redirectUrl` là `javascript:...` hoặc `//evil.com` | Bị từ chối | Đạt |
| 4 | Gia sư tạo khoản học phí | Gia đình nhận thông báo | Thiếu (NTF-3) |
