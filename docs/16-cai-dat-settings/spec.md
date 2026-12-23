# Cài đặt gia sư

[← Mục lục](../spec-index.md) · Service: `tutor` · Yêu cầu: FEE-3 trong [SPEC.md](../SPEC.md) · Review code: [16](feature.md)

## Mục tiêu

Gia sư khai báo thông số dạy và tài khoản nhận tiền một lần, để các màn khác dùng làm mặc định.

## Vai trò và phạm vi

TUTOR và ADMIN, mỗi người một bộ cài đặt riêng. Hồ sơ và mật khẩu thuộc [05](../05-nguoi-dung-users/spec.md).

## Màn hình

`/settings`.

## API

| Method | Đường dẫn | Quyền ở gateway | RPC |
|---|---|---|---|
| GET | `/settings/teaching` | ADMIN, TUTOR | `settings.teachingGet` |
| PUT | `/settings/teaching` | ADMIN, TUTOR | `settings.teachingUpdate` |
| GET | `/settings/payment` | ADMIN, TUTOR | `settings.paymentGet` |
| PUT | `/settings/payment` | ADMIN, TUTOR | `settings.paymentUpdate` |

## Dữ liệu vào

Mỗi lần lưu phải gửi đủ mọi trường.

| Cài đặt dạy | Quy tắc | Mặc định |
|---|---|---|
| `sessionDurationMinutes` | 15–480 | 90 |
| `defaultFee` | 0–1.000.000.000 | 250.000 |
| `timezone` | 1–64 ký tự | `hanoi` |
| `workHoursStart`, `workHoursEnd` | `HH:mm`, kết thúc sau bắt đầu | 08:00, 21:00 |
| `remindStudents`, `allowOnlineBooking` | Bật hoặc tắt | Bật |
| `autoInvoiceMonthly`, `breakBetweenSessions` | Bật hoặc tắt | Tắt |

| Cài đặt nhận tiền | Quy tắc | Mặc định |
|---|---|---|
| `bankName` | 1–100 ký tự | Trống |
| `accountHolder` | 1–255 ký tự | Trống |
| `accountNumber` | 6–30 chữ số; khoảng trắng tự bỏ | Trống |
| `branch` | Tối đa 255 ký tự | Trống |
| `autoPaymentReminder` | Bật hoặc tắt | Bật |
| `electronicReceipt` | Bật hoặc tắt | Tắt |

## Quy tắc nghiệp vụ

1. Chưa lưu lần nào thì API trả giá trị mặc định, không trả lỗi.
2. Lưu lại thì ghi đè bộ cài đặt của chính người đó.
3. Tùy chọn chưa có chức năng phía sau phải ẩn hoặc ghi rõ là chưa hoạt động.

## Tiêu chí nghiệm thu

| # | Khi | Thì | Hiện trạng |
|---|---|---|---|
| 1 | TUTOR mới mở cài đặt | Thấy giá trị mặc định | Đạt |
| 2 | TUTOR lưu tài khoản ngân hàng | Lưu thành công, mở lại vẫn còn | Lỗi: 403 vì gateway không gửi `role` (V-08) |
| 3 | TUTOR lưu cài đặt dạy | Lưu thành công | Lỗi: như trên (V-08) |
| 4 | Nhập số tài khoản có chữ cái | Nhận 422 | Đạt |
