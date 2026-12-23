# Học phí

[← Mục lục](../spec-index.md) · Service: `tutor` · Yêu cầu: FEE-1, FEE-2, FEE-4, FEE-5 trong [SPEC.md](../SPEC.md) · Review code: [15](feature.md)

## Mục tiêu

Gia sư theo dõi khoản phải thu. Gia đình biết còn nợ bao nhiêu và chuyển khoản vào đâu.

## Vai trò và phạm vi

| Vai trò | Quyền |
|---|---|
| ADMIN | Mọi khoản thu, qua API |
| TUTOR | Khoản thu của lớp mình |
| STUDENT | Xem khoản của mình |
| PARENT | Xem khoản của con |

## Màn hình

`/fees`: bảng quản lý cho TUTOR; danh sách cần đóng cho STUDENT, PARENT.

## API

| Method | Đường dẫn | Quyền ở gateway | RPC |
|---|---|---|---|
| POST | `/tuitions` | ADMIN, TUTOR | `tuition.create` |
| GET | `/tuitions/summary` | ADMIN, TUTOR | `tuition.getSummary` |
| GET | `/tuitions` | Đã đăng nhập | `tuition.getAll` |
| GET | `/tuitions/:id` | Đã đăng nhập | `tuition.getById` |
| PUT | `/tuitions/:id` | ADMIN, TUTOR | `tuition.update` |
| DELETE | `/tuitions/:id` | ADMIN, TUTOR | `tuition.delete` |

## Dữ liệu vào

| Trường | Tạo | Quy tắc |
|---|---|---|
| `classId`, `studentId` | Bắt buộc | Học sinh đang ở trong lớp; không đổi được khi sửa |
| `amount` | Bắt buộc | Yêu cầu: lớn hơn 0. Hiện nhận cả 0 |
| `status` | Tùy chọn | `UNPAID` (mặc định), `PAID`, `OVERDUE` |
| `dueDate`, `paidDate`, `note` | Tùy chọn | |

Danh sách nhận `page`, `limit`, `classId`, `studentId`, `status`. Tổng hợp nhận `classId`.

## Quy tắc nghiệp vụ

1. Khoản `PAID` luôn có `paidDate`; bỏ trống thì lấy thời điểm hiện tại, cả khi tạo và khi sửa.
2. Khoản `UNPAID` quá `dueDate` được coi là quá hạn, theo cùng một cách tính ở mọi màn.
3. Doanh thu là tổng khoản `PAID`.
4. Cảnh báo khi trùng học sinh, lớp và kỳ thu.
5. Hệ thống không thu tiền trực tuyến. Gia sư tự xác nhận đã nhận tiền.
6. Gia đình thấy tài khoản nhận tiền và mã QR của đúng gia sư trên hóa đơn của mình.

## Mã lỗi

| HTTP | Mã trong code | Nội dung |
|---|---|---|
| 400 | `CLASS_ID_INVALID` | classId phải là UUID |
| 400 | `ID_MUST_BE_UUID` | ID phải là UUID |
| 400 | `STUDENT_NOT_IN_CLASS` | Học sinh chưa ghi danh vào lớp này |
| 400 | `TUTOR_ID_INVALID` | tutorId phải là UUID |
| 400 | `USER_ID_MUST_BE_UUID` | ID người dùng phải là UUID |
| 404 | `CLASS_NOT_FOUND` | Không tìm thấy lớp học |
| 404 | `TUITION_RECORD_NOT_FOUND` | Không tìm thấy hồ sơ học phí |

## Tiêu chí nghiệm thu

| # | Khi | Thì | Hiện trạng |
|---|---|---|---|
| 1 | Tạo khoản cho học sinh ngoài lớp | Nhận 400 | Đạt |
| 2 | Tạo khoản với số tiền 0 | Nhận 422 | Lỗi (V-10) |
| 3 | Tạo thẳng khoản `PAID`, không nhập ngày | `paidDate` là hôm nay, có trong doanh thu | Lỗi (V-10) |
| 4 | So số quá hạn ở tổng quan và ở `/fees` | Hai số bằng nhau | Lỗi: tổng quan không tính khoản `UNPAID` đã quá hạn (V-11) |
| 5 | PARENT mở hóa đơn chưa đóng | Thấy số tài khoản và mã QR | Thiếu |
| 6 | STUDENT gọi khoản thu của bạn khác | Bị từ chối | Đạt |
