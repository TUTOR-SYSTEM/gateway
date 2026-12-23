# Xác thực

[← Mục lục](../feature-index.md) · Spec: SPECS §4.1 ([SPECS.md](../../../ui/docs/SPECS.md))

## Phạm vi

Mọi role: đăng nhập, đăng ký, Google, quên/đặt lại mật khẩu, xác minh email, phụ huynh đặt mật khẩu lần đầu.

**Luồng:** UI `(auth)` → gateway `auth.*` → `user`. Access token ở bộ nhớ UI; refresh token ở cookie httpOnly, xoay vòng trong Redis.

## API

| Method | Đường dẫn | Quyền |
|---|---|---|
| POST | `/auth/register` | Công khai |
| POST | /auth/login · /auth/login/user-code | Công khai |
| POST | /auth/refresh · /auth/logout | Cookie |
| POST | /auth/forgot-password · /auth/reset-password · /auth/verify-email · /auth/resend-verify-email | Công khai |
| POST | `/auth/setup-parent-password` | Công khai |
| GET | /auth/google · /auth/google/callback | Công khai |

## File chính

- [`ui/components/providers/auth.provider.tsx`](<../../../ui/components/providers/auth.provider.tsx>)
- [`ui/lib/oauth.ts`](<../../../ui/lib/oauth.ts>)
- [`gateway/src/features/auth/auth.controller.ts`](<../../src/features/auth/auth.controller.ts>)
- [`user/src/features/auth/auth.service.ts`](<../../../user/src/features/auth/auth.service.ts>)

## Module gateway

Controller: [`src/features/auth/auth.controller.ts`](../../src/features/auth/auth.controller.ts)

| Route | Quyền ở gateway | RPC pattern → queue |
|---|---|---|
| `POST /auth/register` | Công khai | `auth.register` → `user_queue` |
| `POST /auth/login` | Công khai | `auth.login` → `user_queue` |
| `POST /auth/login/user-code` | Công khai | `auth.loginByUserCode` → `user_queue` |
| `POST /auth/refresh` | Công khai | `auth.refresh` → `user_queue` |
| `POST /auth/logout` | Đã đăng nhập | `auth.logout` → `user_queue` |
| `POST /auth/forgot-password` | Công khai | `auth.forgotPassword` → `user_queue` |
| `POST /auth/reset-password` | Công khai | `auth.resetPassword` → `user_queue` |
| `POST /auth/verify-email` | Công khai | `auth.verifyEmail` → `user_queue` |
| `POST /auth/resend-verify-email` | Công khai | `auth.resendVerifyEmail` → `user_queue` |
| `POST /auth/setup-parent-password` | Công khai | `auth.setupParentPassword` → `user_queue` |
| `GET /auth/google` | Công khai | Không gọi RPC |
| `GET /auth/google/callback` | Công khai | `auth.googleLogin` → `user_queue` |

## Lỗi và rủi ro

### 01-1. Nút đăng nhập Facebook vẫn hiện nhưng route đã tắt

**Mức:** Cao · **Bằng chứng:** Đọc code

Bấm nút là rời ứng dụng và gặp trang lỗi 404.

- **Vị trí:** [`ui/components/auth/login-form.tsx:272`](<../../../ui/components/auth/login-form.tsx#L272>), [`ui/components/auth/register-form.tsx:211`](<../../../ui/components/auth/register-form.tsx#L211>), [`ui/lib/oauth.ts:42`](<../../../ui/lib/oauth.ts#L42>), [`gateway/src/features/auth/auth.controller.ts:469`](<../../src/features/auth/auth.controller.ts#L469>)
- **Cách sửa:** Ẩn nút trong `AuthOAuthRow` khi không truyền `onFacebook`, hoặc bật lại route.

### 01-2. Mở lại nhiều tab cùng lúc có thể bị đăng xuất

**Trạng thái:** ✅ Đã sửa 2026-12-23 · **Mức:** Trung bình · **Bằng chứng:** Đã tái hiện bằng unit test

Trước khi sửa, `AuthProvider` gọi refresh trực tiếp, bỏ qua Web Lock. Tab đến sau dùng cookie cũ: nhận 401, hoặc làm thu hồi cả phiên.

- **Vị trí:** [`ui/components/providers/auth.provider.tsx:151`](<../../../ui/components/providers/auth.provider.tsx#L151>), [`ui/lib/axios/refresh-access-token.ts:42`](<../../../ui/lib/axios/refresh-access-token.ts#L42>), [`user/src/features/auth/auth.service.ts:1072`](<../../../user/src/features/auth/auth.service.ts#L1072>)
- **Đã sửa:** `AuthProvider` khôi phục phiên qua `refreshAccessTokenViaStore()`, nên các tab refresh lần lượt và tab sau dùng cookie đã xoay vòng của tab trước.
- **Test:** [`ui/test/components/providers/auth-provider-restore.test.tsx`](<../../../ui/test/components/providers/auth-provider-restore.test.tsx>)
- **Còn lại:** Trình duyệt không có Web Locks, hoặc trang mở qua HTTP không phải `localhost`, vẫn refresh không khóa.

### 01-3. Google sign-in tự tạo tài khoản TUTOR

**Mức:** Trung bình · **Bằng chứng:** Đọc code

Đăng ký thường chỉ tạo STUDENT, nhưng ai có tài khoản Google cũng thành gia sư. Cần chủ dự án xác nhận chủ đích.

- **Vị trí:** [`user/src/features/auth/auth.service.ts:483`](<../../../user/src/features/auth/auth.service.ts#L483>)
- **Cách sửa:** Tạo STUDENT, hoặc để tài khoản chờ duyệt.

### 01-4. Không có cách gửi lại email xác minh

**Trạng thái:** ✅ Đã sửa 2026-12-23 · **Mức:** Thấp · **Bằng chứng:** Đọc code

Trước khi sửa, RPC `auth.resendVerifyEmail` có sẵn nhưng gateway không mở route, và UI không có nút gửi lại.

- **Vị trí:** [`gateway/src/features/auth/auth.controller.ts`](<../../src/features/auth/auth.controller.ts>), [`user/src/features/auth/auth.service.ts`](<../../../user/src/features/auth/auth.service.ts>), [`ui/components/auth/resend-verify-email.tsx`](<../../../ui/components/auth/resend-verify-email.tsx>)
- **Đã sửa:**
  - `gateway`: thêm `POST /auth/resend-verify-email`, công khai, tối đa 10 lần mỗi phút theo IP. `user` giới hạn 10 lần mỗi giờ theo email.
  - `user`: gửi email ở nền, để thời gian phản hồi không cho biết email nào có tài khoản.
  - `ui`: màn `/verify-email` có form gửi lại khi liên kết lỗi, hết hạn hoặc thiếu mã.
- **Test:** `auth.controller.spec.ts` (`gateway`), `auth.service.spec.ts` và `auth.rpc.controller.spec.ts` (`user`), `verify-email.test.tsx` (`ui`).

## Phần đang tốt

- Callback OAuth có `state` ở cookie và dấu phiên trong tab, chặn login CSRF.
- Khóa tài khoản và đếm OTP dùng thao tác nguyên tử.
