# Bug: Xác thực và phiên

[← Mục lục](../README.md) · [Spec](spec.md) · [Review code](feature.md)

Chỉ gồm bug **còn mở** của các route trong [spec](spec.md#api). Bug hạ tầng và review luồng của các module khác nằm ở [00-nen-tang-rpc-bao-mat](../00-nen-tang-rpc-bao-mat/bug.md).

Đối chiếu lại với code ngày 2026-12-23, gồm cả thay đổi chưa commit. Tất cả dựa trên đọc code, chưa chạy thử trên app thật.

## Danh sách

| ID | Mức | Route | Lỗi |
|---|---|---|---|
| [AUTH-05](#auth-05) | Trung bình | `POST /auth/login/user-code` | Mã có chữ thường hoặc dưới 6 ký tự thì không đăng nhập được |
| [AUTH-07](#auth-07) | Trung bình | `POST /auth/forgot-password` | Không nhận `userCode` như spec; tài khoản không có email không khôi phục được mật khẩu |
| [AUTH-09](#auth-09) | Trung bình | Mọi route có gọi RPC, trừ `register` | Lỗi 503 mất mã và thông báo riêng |
| [AUTH-10](#auth-10) | Trung bình | `GET /auth/google/callback` | Google lỗi hoặc bị hủy thì người dùng kẹt ở trang JSON |
| [M-GW-3](#m-gw-3) | Trung bình | `POST /auth/register` | Không giới hạn theo email, có thể bị dùng để gửi thư rác |
| [AUTH-14](#auth-14) | Thấp | `register`, `reset-password`, `setup-parent-password` | Quy tắc mật khẩu trong spec lệch code; UI có chữ viết cứng |

Không có bug mở riêng cho `login`, `refresh`, `logout`, `verify-otp`, `verify-email`, `resend-verify-email` và `GET /auth/google`; các route có gọi RPC trong số này vẫn chịu AUTH-09.

## Chi tiết

<a id="auth-05"></a>

### AUTH-05. Mã nhập tay không đăng nhập được

- **Route:** `POST /auth/login/user-code`
- **Vị trí:** `user/src/packages/entities/student/student.schema.ts:30` (cho 1–6 ký tự), `user/src/features/student/student.service.ts` (lưu nguyên văn `dto.userCode`), `loginByUserCodeSchema` ở `user/src/packages/entities/auth/auth.schema.ts:68` (đúng 6 ký tự, đổi sang chữ hoa). Schema ở `admin.schema.ts:119` và `user.schema.ts:123` cũng chỉ giới hạn tối đa 6 ký tự.
- **Hậu quả:** mã `abc123` được lưu chữ thường nhưng tra bằng `ABC123` nên trả 401. Mã `HS1` luôn bị 422.
- **Cách sửa:** dùng chung một quy tắc khi tạo, sửa và đăng nhập: `trim`, chữ hoa, đúng 6 ký tự. Rà lại mã đã lưu.

<a id="auth-07"></a>

### AUTH-07. Không có email thì không khôi phục được mật khẩu

- **Route:** `POST /auth/forgot-password`
- **Vị trí:** `forgotPasswordSchema` ở gateway và user; `forgotPasswordService` ở `user/src/features/auth/auth.service.ts:754`.
- **Hậu quả:** spec ghi nhận `email` hoặc `userCode`, code chỉ nhận `email` hoặc `key`. Tài khoản có email giả `@no-email.local` được trả lời như bình thường nhưng không có mã nào được gửi.
- **Cách sửa:** nhận `userCode` khi tài khoản có email thật. Trường hợp còn lại, UI hướng dẫn liên hệ gia sư hoặc admin.

<a id="auth-09"></a>

### AUTH-09. Mất thông báo của lỗi 503

- **Route:** `login`, `login/user-code`, `refresh`, `logout`, `forgot-password`, `verify-otp`, `reset-password`, `verify-email`, `resend-verify-email`, `setup-parent-password`, `google/callback`
- **Vị trí:** `send()` ở `gateway/src/features/rabbitmq/rmq.producer.ts`, đoạn tính `clientMessage`.
- **Hậu quả:** service trả `SESSION_CHECK_UNAVAILABLE` hoặc `SECURITY_CHECK_UNAVAILABLE`, nhưng gateway thay bằng `INTERNAL_SERVER_ERROR`. Status vẫn là 503, người dùng chỉ thấy lỗi chung thay vì "vui lòng thử lại" như bảng mã lỗi trong spec. Đổi mật khẩu trong module người dùng cũng bị ảnh hưởng.
- **Cách sửa:** cho một danh sách mã 503 an toàn đi qua, phần còn lại vẫn che.

<a id="auth-10"></a>

### AUTH-10. Google callback lỗi trả JSON

- **Route:** `GET /auth/google/callback`
- **Vị trí:** `googleAuthCallback` ở `gateway/src/features/auth/auth.controller.ts`, `gateway/src/packages/guards/oauth-state.guard.ts`, `gateway/src/packages/filters/http-exception.filter.ts`.
- **Kịch bản:** người dùng bấm hủy ở Google, `state` hết hạn sau 10 phút, tài khoản bị khóa, hoặc user-service lỗi.
- **Cách sửa:** thêm filter riêng cho callback, chuyển hướng về `/login?error=oauth_failed`. UI đã xử lý tham số này.

<a id="m-gw-3"></a>

### M-GW-3. Đăng ký không giới hạn theo email

- **Route:** `POST /auth/register`
- **Vị trí:** `register` ở `gateway/src/features/auth/auth.controller.ts` (chỉ có 5 lần/phút theo IP); `registerDecoy` ở `user/src/features/auth/auth.service.ts:677`.
- **Hậu quả:** mỗi lần đăng ký bằng email đã có tài khoản đều gửi một thư báo cho chủ email. Gọi từ nhiều IP thì hộp thư đó bị gửi liên tục. `forgot-password` và `resend-verify-email` đã có giới hạn theo email, `register` thì chưa.
- **Cách sửa:** đếm theo email như `resend-verify-email`. Khi vượt mức thì bỏ gửi thư nhưng giữ nguyên câu trả lời, để không lộ email có tồn tại.

<a id="auth-14"></a>

### AUTH-14. Spec lệch code và chữ viết cứng

- **Route:** `POST /auth/register`, `POST /auth/reset-password`, `POST /auth/setup-parent-password`
- [spec.md](spec.md) ghi mật khẩu dài 16 ký tự; code nhận 8–100. Cần chốt con số đúng.
- `ui/components/auth/setup-parent-password.tsx:84`, `:87` và `:123`: chữ tiếng Việt viết cứng, không đổi theo ngôn ngữ.

## Chờ chốt

- `GET /auth/google/callback`: người đăng nhập Google lần đầu được tạo với vai trò `TUTOR`. Đây là quyết định sản phẩm, chưa tính là bug. Xem mục 01-3 trong [feature.md](feature.md) và tiêu chí 8 trong [spec.md](spec.md).

## Thứ tự sửa đề xuất

1. AUTH-05: người dùng không vào được.
2. AUTH-10, AUTH-09, AUTH-07.
3. M-GW-3.
4. AUTH-14.
