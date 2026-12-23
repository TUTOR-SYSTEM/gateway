# Quản lý gia sư

[← Mục lục](../spec-index.md) · Service: `user` · Yêu cầu: ACC-1, ACC-2 trong [SPEC.md](../SPEC.md) · Review code: [03](feature.md)

## Mục tiêu

ADMIN tạo và quản lý tài khoản gia sư, và nắm được mỗi gia sư đang phụ trách bao nhiêu lớp, học sinh.

## Vai trò và phạm vi

Chỉ ADMIN.

## Màn hình

`/tutors`: danh sách, tìm kiếm, thêm, sửa, đặt mật khẩu, xóa.

## API

| Method | Đường dẫn | Quyền ở gateway | RPC |
|---|---|---|---|
| POST | `/admin/tutors` | ADMIN | `admin.createTutor` |
| GET | `/admin/tutors` | ADMIN | `admin.listTutors` |
| GET | `/admin/tutors/:id` | ADMIN | `admin.getTutor` |
| PUT | `/admin/tutors/:id` | ADMIN | `admin.updateTutor` |
| PUT | `/admin/tutors/:id/password` | ADMIN | `admin.setTutorPassword` |
| DELETE | `/admin/tutors/:id` | ADMIN | `admin.deleteTutor` |

## Dữ liệu vào

| Trường | Tạo | Quy tắc |
|---|---|---|
| `email` | Bắt buộc | Không trùng |
| `firstName`, `lastName` | Bắt buộc | 2–100 ký tự |
| `subjects` | Bắt buộc | 1–20 môn |
| `username` | Tùy chọn | Tối đa 50 ký tự; bỏ trống thì tự sinh |
| `password` | Tùy chọn | 8–20 ký tự, đủ 4 loại ký tự; bỏ trống thì tự sinh |
| `phone`, `school`, `description` | Tùy chọn | Tối đa 20, 255 và 5000 ký tự |
| `gender`, `dateOfBirth`, `isActive` | Tùy chọn | `isActive` mặc định `true` |

Khi sửa, mọi trường đều tùy chọn và có thêm `avatar`. Trường lạ bị từ chối. Danh sách nhận `page`, `limit` (tối đa 100), `search`, `isActive`.

## Quy tắc nghiệp vụ

1. Gia sư mới có mã riêng và phải đổi mật khẩu ở lần đăng nhập đầu.
2. Đổi email làm email trở về trạng thái chưa xác minh. Đổi email hoặc khóa tài khoản thu hồi mọi phiên.
3. Danh sách trả kèm `classCount`, `studentCount` và danh sách học sinh của từng gia sư.
4. Không xóa gia sư còn học sinh, lớp hoặc chương trình.

## Thông báo và email

Gia sư nhận thông báo "Tài khoản gia sư của bạn đã được tạo" và email có thông tin đăng nhập.

## Mã lỗi

| HTTP | Mã trong code | Nội dung |
|---|---|---|
| 400 | `ADMIN_INVALID_ID` | ID không hợp lệ |
| 400 | `CLASS_TUTOR_CONFLICT` | Học sinh đang học lớp của gia sư khác nên không thể đổi gia sư quản lý. Hãy chuyển học sinh khỏi lớp đó trước. |
| 400 | `EMAIL_EXISTS` | Email đã tồn tại |
| 400 | `STUDENT_CODE_EXISTS` | Mã học sinh đã tồn tại |
| 400 | `USERNAME_EXISTS` | Tên đăng nhập đã tồn tại |
| 400 | `VALIDATION_FAILED` | Dữ liệu không hợp lệ |
| 403 | `FORBIDDEN_USER_ACTION` | Bạn không có quyền thực hiện thao tác này trên người dùng này |
| 404 | `PARENT_NOT_FOUND` | Không tìm thấy phụ huynh |
| 404 | `STUDENT_NOT_FOUND` | Không tìm thấy học sinh |
| 404 | `TUTOR_NOT_FOUND` | Không tìm thấy gia sư |
| 409 | `UNABLE_TO_GENERATE_USERNAME` | Không tạo được tên đăng nhập duy nhất |
| 409 | `UNABLE_TO_GENERATE_USER_CODE` | Không tạo được mã người dùng duy nhất sau 5 lần thử |
| 409 | `USER_HAS_LINKED_ACCOUNTS` | Không thể xoá: tài khoản đang được liên kết với học sinh hoặc phụ huynh khác |

## Tiêu chí nghiệm thu

| # | Khi | Thì | Hiện trạng |
|---|---|---|---|
| 1 | TUTOR gọi `/admin/tutors` | Nhận 403 | Đạt |
| 2 | Tạo gia sư bằng email đã dùng | Nhận 400, lỗi gắn vào trường `email` | Đạt |
| 3 | Khóa gia sư đang đăng nhập | Phiên của người đó mất hiệu lực trong 5 giây | Đạt |
| 4 | Xóa gia sư còn học sinh | Nhận 409, không xóa gì | Đạt |
| 5 | Xóa gia sư hết học sinh nhưng còn lớp hoặc chương trình | Nhận 409, không xóa gì | Lỗi: lớp và chương trình bị xóa theo (V-04) |
| 6 | Đọc email tạo tài khoản | Không có mật khẩu dạng chữ thường | Lỗi (V-17) |
