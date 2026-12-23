# Người dùng và hồ sơ cá nhân

[← Mục lục](../spec-index.md) · Service: `user` · Yêu cầu: ACC-10 trong [SPEC.md](../SPEC.md) · Review code: [05](feature.md)

## Mục tiêu

Người dùng tự quản lý hồ sơ và mật khẩu. ADMIN khóa, mở và sửa mọi tài khoản.

## Vai trò và phạm vi

Mọi người sửa hồ sơ của mình. Thao tác trên người khác chỉ dành cho ADMIN.

## Màn hình

`/settings` (hồ sơ, bảo mật) và `/change-password`. Chưa có trang `/users`; các API quản trị chỉ gọi trực tiếp.

## API

| Method | Đường dẫn | Quyền ở gateway | RPC |
|---|---|---|---|
| GET | `/users` | ADMIN | `user.getUsers` |
| GET | `/users/detail-user` | Đã đăng nhập | `user.getDetailUser` |
| GET | `/users/get-by-field` | ADMIN | `user.getUserByField` |
| POST | `/users` | ADMIN | `user.createUser` |
| PUT | `/users` | Đã đăng nhập | `user.updateUser` |
| PUT | `/users/:id` | ADMIN | `user.updateUserByAdmin` |
| PUT | `/users/:id/status` | ADMIN | `user.updateStatusUser` |
| DELETE | `/users/:id` | ADMIN | `user.deleteUserByAdmin` |
| POST | `/users/change-password` | Đã đăng nhập | `user.changePassword` |

## Dữ liệu vào

| Thao tác | Quy tắc |
|---|---|
| Sửa hồ sơ | Họ, tên 2–100 ký tự; `username` tối đa 50; `phone` 20; `description` 5000; `avatar` là URL ảnh jpg, png, webp hoặc gif |
| Đổi email của mình | Phải gửi kèm `currentPassword` |
| Đổi mật khẩu | `currentPassword`, `newPassword`; mật khẩu mới phải khác mật khẩu cũ |
| Khóa hoặc mở | `isActive` là trạng thái đích, không phải lệnh đảo trạng thái |
| Tìm theo trường | Chỉ nhận `id`, `email`, `username`, `phone`, `userCode` |
| Danh sách | `page`, `limit` (tối đa 100), `search`, `role`, `isActive` |

## Quy tắc nghiệp vụ

1. Không ai tự đổi được `role`, `isActive`, `userCode`, `parentId`, `tutorId` hoặc liên kết Google, Facebook.
2. STUDENT không tự đổi được họ tên và email.
3. Nhập sai mật khẩu hiện tại quá 5 lần trong 15 phút thì bị khóa thao tác.
4. ADMIN không tự khóa, tự hạ quyền hoặc tự xóa mình.
5. Hệ thống luôn còn ít nhất một ADMIN đang hoạt động.
6. Không xóa người còn tài khoản liên kết.
7. Không API nào trả về mật khẩu đã băm.

## Mã lỗi

| HTTP | Mã trong code | Nội dung |
|---|---|---|
| 400 | `CANNOT_UPDATE_RESTRICTED_FIELDS` | Bạn không được tự thay đổi các trường này (vai trò, trạng thái, mã, liên kết) |
| 400 | `CURRENT_PASSWORD_INCORRECT` | Mật khẩu hiện tại không đúng |
| 400 | `FAILED_TO_CREATE_USER` | Tạo người dùng thất bại |
| 400 | `INVALID_CREDENTIALS` | Thông tin đăng nhập không đúng |
| 400 | `INVALID_LINK_TARGET` | Tài khoản liên kết không hợp lệ (sai vai trò hoặc không tồn tại) |
| 400 | `INVALID_SESSION` | Phiên đăng nhập không hợp lệ, vui lòng đăng nhập lại |
| 400 | `STUDENT_CANNOT_UPDATE_EMAIL` | Học sinh không được tự thay đổi email |
| 400 | `STUDENT_CANNOT_UPDATE_NAME` | Học sinh không được tự thay đổi họ tên |
| 400 | `UNSUPPORTED_FIELD` | Trường không được hỗ trợ |
| 400 | `USER_ID_MUST_BE_UUID` | ID người dùng phải là UUID |
| 400, 404 | `USER_NOT_FOUND` | Không tìm thấy người dùng |
| 400, 409 | `ACCOUNT_ALREADY_EXISTS` | Không thể tạo tài khoản với thông tin này |
| 403 | `FORBIDDEN_USER_ACTION` | Bạn không có quyền thực hiện thao tác này trên người dùng này |
| 409 | `CANNOT_MODIFY_OWN_STATUS` | Không thể khoá hoặc xoá chính tài khoản của bạn |
| 409 | `EMAIL_EXISTS` | Email đã tồn tại |
| 409 | `LAST_ADMIN_CANNOT_BE_REMOVED` | Không thể khoá hoặc xoá quản trị viên hoạt động cuối cùng |
| 409 | `STUDENT_CODE_EXISTS` | Mã học sinh đã tồn tại |
| 409 | `UNABLE_TO_GENERATE_USERNAME` | Không tạo được tên đăng nhập duy nhất |
| 409 | `USERNAME_EXISTS` | Tên đăng nhập đã tồn tại |
| 409 | `USER_HAS_LINKED_ACCOUNTS` | Không thể xoá: tài khoản đang được liên kết với học sinh hoặc phụ huynh khác |
| 422 | `NEW_PASSWORD_MUST_DIFFER` | Mật khẩu mới phải khác mật khẩu hiện tại |
| 429 | `CURRENT_PASSWORD_TOO_MANY_ATTEMPTS` | Nhập sai mật khẩu hiện tại quá nhiều lần, vui lòng thử lại sau |
| 503 | `PASSWORD_CHANGED_SIGN_IN_AGAIN` | Mật khẩu đã được đổi, nhưng phiên hiện tại không được gia hạn. Vui lòng đăng nhập lại |
| 503 | `SECURITY_CHECK_UNAVAILABLE` | Hệ thống tạm thời chưa xử lý được yêu cầu, vui lòng thử lại |

## Tiêu chí nghiệm thu

| # | Khi | Thì | Hiện trạng |
|---|---|---|---|
| 1 | TUTOR gửi `role: ADMIN` khi sửa hồ sơ | Bị từ chối, vai trò không đổi | Đạt |
| 2 | STUDENT đổi họ tên qua API | Nhận 400 | Đạt |
| 3 | Đổi email mà thiếu mật khẩu hiện tại | Bị từ chối | Đạt |
| 4 | Khóa ADMIN hoạt động cuối cùng | Nhận 409 | Đạt |
| 5 | ADMIN tạo PARENT hoặc ADMIN qua `POST /users` | Người đó phải đổi mật khẩu lần đầu | Lỗi (V-17) |
