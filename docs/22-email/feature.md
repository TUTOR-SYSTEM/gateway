# Email hệ thống

[← Mục lục](../feature-index.md) · Spec: Phục vụ §4.1 và tạo tài khoản ([SPECS.md](../../../ui/docs/SPECS.md))

## Phạm vi

Nội bộ; người dùng chỉ kích hoạt gián tiếp.

**Luồng:** `user` → RPC có chữ ký `email.*` → `third` → nhà cung cấp email

## API

| Method | Đường dẫn | Quyền |
|---|---|---|
| POST | `/emails/test` | ADMIN |

## File chính

- [`third/src/features/email`](<../../../third/src/features/email>)
- [`user/src/packages/helpers/account-mail.helper.ts`](<../../../user/src/packages/helpers/account-mail.helper.ts>)

## Module gateway

Controller: [`src/features/email/email.controller.ts`](../../src/features/email/email.controller.ts)

| Route | Quyền ở gateway | RPC pattern → queue |
|---|---|---|
| `POST /emails/test` | ADMIN | `email.test` → `third_queue` |

## Lỗi và rủi ro

### 22-1. Email tạo tài khoản chứa mật khẩu thật

**Mức:** Trung bình · **Bằng chứng:** Đọc code

Mật khẩu nằm trong hộp thư và có thể nằm trong DLQ.

- **Vị trí:** [`user/src/packages/helpers/account-mail.helper.ts`](<../../../user/src/packages/helpers/account-mail.helper.ts>)
- **Cách sửa:** Thay bằng link đặt mật khẩu dùng một lần.

### 22-2. Có thể gửi trùng

**Mức:** Thấp · **Bằng chứng:** Đọc code

Message được giao lại nếu service dừng sau khi gửi nhưng trước khi ack.

- **Vị trí:** [`third/src/features/email`](<../../../third/src/features/email>)
- **Cách sửa:** Lưu khóa chống trùng theo message.

## Phần đang tốt

- Giới hạn số email theo người nhận mỗi giờ.
- RPC có chữ ký; log không chứa mật khẩu hay OTP.
