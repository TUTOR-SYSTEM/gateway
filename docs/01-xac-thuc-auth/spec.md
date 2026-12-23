# Xác thực và phiên

[← Mục lục](../spec-index.md) · Service: `user` · Yêu cầu: AUTH-1..AUTH-12 trong [SPEC.md](../SPEC.md) · Review code: [01](feature.md)

## Mục tiêu

Người dùng đăng ký, đăng nhập, khôi phục mật khẩu và đăng xuất an toàn. Mọi service khác tin vào danh tính do feature này cấp.

## Vai trò và phạm vi

Mọi vai trò dùng chung một luồng. STUDENT và PARENT đăng nhập thêm được bằng mã 6 ký tự.

## Màn hình

| Đường dẫn | Chức năng |
|---|---|
| `/login`, `/register` | Đăng nhập, đăng ký |
| `/verify-email` | Xác minh email từ link |
| `/forgot-password`, `/verify-otp`, `/reset-password` | Khôi phục mật khẩu ba bước |
| `/setup-password` | Phụ huynh mới tự đặt mật khẩu từ link |
| `/oauth/callback` | Nhận kết quả đăng nhập Google |
| `/change-password` | Bắt buộc khi đang dùng mật khẩu tạm |

## API

| Method | Đường dẫn | Quyền ở gateway | RPC |
|---|---|---|---|
| POST | `/auth/register` | Công khai | `auth.register` |
| POST | `/auth/login` | Công khai | `auth.login` |
| POST | `/auth/login/user-code` | Công khai | `auth.loginByUserCode` |
| POST | `/auth/refresh` | Công khai | `auth.refresh` |
| POST | `/auth/logout` | Đã đăng nhập | `auth.logout` |
| POST | `/auth/forgot-password` | Công khai | `auth.forgotPassword` |
| POST | `/auth/verify-otp` | Công khai | `auth.verifyResetOtp` |
| POST | `/auth/reset-password` | Công khai | `auth.resetPassword` |
| POST | `/auth/verify-email` | Công khai | `auth.verifyEmail` |
| POST | `/auth/resend-verify-email` | Công khai | `auth.resendVerifyEmail` |
| POST | `/auth/setup-parent-password` | Công khai | `auth.setupParentPassword` |
| GET | `/auth/google` | Công khai | — |
| GET | `/auth/google/callback` | Công khai | `auth.googleLogin` |

Giới hạn riêng: refresh 10 lần/phút theo phiên và 300 lần/phút theo IP; đăng ký và đặt mật khẩu phụ huynh 5 lần/phút; đăng nhập 50 lần/phút; gửi lại email xác minh 10 lần/phút.

## Dữ liệu vào

| Thao tác | Trường | Quy tắc |
|---|---|---|
| Đăng ký | `email`, `password`, `firstName`, `lastName` | Bắt buộc; họ và tên 1–25 ký tự |
| | `username` | Tùy chọn, tối đa 50 ký tự |
| Đăng nhập | `email`, `password` | Mật khẩu tối đa 100 ký tự |
| Đăng nhập bằng mã | `userCode`, `password`, `role` | Mã đúng 6 ký tự; `role` là `PARENT` hoặc `STUDENT` |
| Quên mật khẩu | `email` hoặc `userCode` | Cần ít nhất một trong hai |
| Kiểm mã | `key`, `otp` | `key` là UUID do bước quên mật khẩu trả về; `otp` 6 chữ số |
| Đặt lại mật khẩu | `key`, `otp`, `password`, `confirmPassword` | Hai mật khẩu phải trùng nhau |
| Xác minh email | `jti` | UUID |
| Phụ huynh đặt mật khẩu | `token`, `password` | `token` là UUID, hiệu lực 7 ngày |

## Quy tắc nghiệp vụ

1. Đăng ký công khai luôn tạo `STUDENT`. Client không chọn được vai trò.
2. Mật khẩu dài 16 ký tự, có chữ thường, chữ hoa, chữ số và ký tự đặc biệt.
3. Link xác minh email có hiệu lực 24 giờ.
4. Mã đặt lại mật khẩu có hiệu lực 5 phút. Sai 5 lần thì mã bị hủy, phải xin mã mới. Mỗi email xin tối đa 10 mã mỗi giờ.
5. Khóa đăng nhập 15 phút sau 5 lần sai từ cùng một IP, hoặc 20 lần sai từ mọi IP.
6. Access token sống 3 giờ. Refresh token sống 7 ngày, nằm trong cookie httpOnly.
   Refresh token vừa được thay vẫn dùng lại được trong 30 giây (tải lại trang, mất phản hồi) và nhận đúng token thay thế; sau đó bị coi là dùng lại và phiên bị thu hồi.
7. Đăng xuất chỉ kết thúc phiên của thiết bị hiện tại.
8. Khóa tài khoản hoặc đặt lại mật khẩu thu hồi mọi phiên. Phiên cũ có thể còn dùng được tối đa 5 giây do cache.
9. Không kiểm tra được phiên thì từ chối với 503, không cho qua.
10. Câu trả lời của đăng ký và quên mật khẩu không cho biết email có tồn tại hay không.

## Luồng khôi phục mật khẩu

Nhập email → nhận mã 6 số → nhập mã ở `/verify-otp` → đặt mật khẩu mới → mọi phiên bị thu hồi → đăng nhập lại.

## Mã lỗi

| HTTP | Mã trong code | Nội dung |
|---|---|---|
| 400 | `AUTH_USERNAME_TAKEN` | Tên đăng nhập đã được sử dụng |
| 400 | `FAILED_TO_CREATE_USER` | Tạo người dùng thất bại |
| 400 | `FAILED_TO_UPDATE_PASSWORD` | Cập nhật mật khẩu thất bại |
| 400 | `INVALID_PARENT_SETUP_TOKEN` | Liên kết đặt mật khẩu không hợp lệ hoặc đã hết hạn |
| 400 | `INVALID_RESET_OTP` | Mã xác nhận không đúng hoặc đã hết hạn |
| 400 | `INVALID_VERIFY_EMAIL_TOKEN` | Mã xác minh email không hợp lệ hoặc đã hết hạn |
| 400 | `USER_NOT_FOUND` | Không tìm thấy người dùng |
| 400, 401 | `INVALID_SESSION` | Phiên đăng nhập không hợp lệ, vui lòng đăng nhập lại |
| 401 | `ACCOUNT_DEACTIVATED` | Tài khoản đã bị vô hiệu hóa |
| 401 | `FACEBOOK_LINK_REQUIRES_SIGN_IN` | Email này đã có tài khoản. Hãy đăng nhập bằng mật khẩu hoặc Google trước khi dùng Facebook |
| 401 | `INVALID_CREDENTIALS` | Thông tin đăng nhập không đúng |
| 401 | `INVALID_OR_EXPIRED_REFRESH_TOKEN` | Refresh token không hợp lệ hoặc đã hết hạn |
| 401 | `INVALID_TOKEN_PAYLOAD` | Nội dung token không hợp lệ |
| 401 | `INVALID_TOKEN_TYPE` | Loại token không hợp lệ |
| 401 | `USER_NO_LONGER_EXISTS` | Người dùng không còn tồn tại |
| 429 | `AUTH_TOO_MANY_REQUESTS` | Đã gửi quá nhiều yêu cầu cho địa chỉ này, vui lòng thử lại sau 1 giờ |
| 429 | `RESET_OTP_TOO_MANY_ATTEMPTS` | Nhập sai mã quá nhiều lần. Vui lòng yêu cầu mã mới |
| 429 | `TOO_MANY_LOGIN_ATTEMPTS_WAIT` | Đăng nhập sai quá nhiều lần, vui lòng thử lại sau {} phút |
| 503 | `SECURITY_CHECK_UNAVAILABLE` | Hệ thống tạm thời chưa xử lý được yêu cầu, vui lòng thử lại |
| 503 | `SESSION_CHECK_UNAVAILABLE` | Không thể xác minh phiên đăng nhập lúc này, vui lòng thử lại |

## Tiêu chí nghiệm thu

| # | Khi | Thì | Hiện trạng |
|---|---|---|---|
| 1 | Đăng ký kèm `role: ADMIN` | Tài khoản tạo ra vẫn là `STUDENT` | Đạt |
| 2 | Đăng ký bằng email đã có tài khoản | Câu trả lời giống hệt đăng ký thành công | Đạt |
| 3 | Sai mật khẩu 5 lần từ một IP rồi nhập đúng | Nhận 429 kèm số phút còn phải chờ | Đạt |
| 4 | Đăng xuất rồi gọi API bằng token cũ sau 5 giây | Nhận 401 | Đạt |
| 5 | Redis ngừng hoạt động | API cần đăng nhập trả 503 | Đạt |
| 6 | Mở trang đăng nhập | Không có nút Facebook | Lỗi (V-09) |
| 7 | Tài khoản do người khác tạo đăng nhập lần đầu | Phải đổi mật khẩu trước khi dùng tiếp | Lỗi một phần (V-17) |
| 8 | Người lạ đăng nhập Google lần đầu | Nhận vai trò default là TUTOR hặc role đã được link từ trước | Chờ chốt; hiện là `TUTOR` |
