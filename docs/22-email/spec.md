# Email

[← Mục lục](../spec-index.md) · Service: `third` · Yêu cầu: ACC-9, AUTH-1, AUTH-5, AUTH-6 trong [SPEC.md](../SPEC.md) · Review code: [22](feature.md)

## Mục tiêu

Gửi email giao dịch của hệ thống. Người dùng không gọi trực tiếp feature này.

## API

| Method | Đường dẫn | Quyền ở gateway | RPC |
|---|---|---|---|
| POST | `/emails/test` | ADMIN | `email.test` |

## Loại email

| RPC | Khi nào | Giới hạn mỗi người nhận |
|---|---|---|
| `email.sendVerifyEmail` | Đăng ký, gửi lại xác minh | 10/giờ |
| `email.sendPasswordResetOtp` | Quên mật khẩu | 10/giờ |
| `email.sendAccountCreated` | ADMIN hoặc TUTOR tạo tài khoản | 20/giờ |
| `email.sendAccountExists` | Đăng ký bằng email đã có tài khoản | 5/giờ |
| `email.sendParentLinked` | Phụ huynh mới, kèm link đặt mật khẩu | 5/giờ |

## Quy tắc nghiệp vụ

1. Không gửi tới địa chỉ thay thế `@no-email.local`.
2. Email không chứa mật khẩu dạng chữ thường; dùng link đặt mật khẩu một lần.
3. Gửi lại cùng một message không tạo hai email.
4. Bộ đếm giới hạn không lưu địa chỉ email gốc.

## Tiêu chí nghiệm thu

| # | Khi | Thì | Hiện trạng |
|---|---|---|---|
| 1 | Gửi mã đặt lại lần thứ 11 trong một giờ | Bị từ chối với 429 | Đạt |
| 2 | Tạo tài khoản gia sư | Email có link đặt mật khẩu, không có mật khẩu | Lỗi (V-17) |
| 3 | `third` dừng sau khi gửi nhưng trước khi ack | Người nhận chỉ có một email | Lỗi: có thể gửi trùng |
