# Lịch học

[← Mục lục](../spec-index.md) · Service: `tutor` · Yêu cầu: SES-4..SES-6 trong [SPEC.md](../SPEC.md) · Review code: [13](feature.md)

## Mục tiêu

Xem lịch theo tuần hoặc tháng, và khai báo lịch lặp hằng tuần của lớp.

## Hai khái niệm khác nhau

| | Buổi học (`sessions`) | Lịch lặp (`schedules`) |
|---|---|---|
| Ý nghĩa | Một buổi cụ thể, có ngày giờ | Khung giờ cố định trong tuần |
| Trang `/schedule` dùng | Có | Không |

Trang `/schedule` hiển thị, tạo và sửa buổi học ([09](../09-buoi-hoc-sessions/spec.md)). Phần dưới đây đặc tả lịch lặp.

## Vai trò và phạm vi

`/schedule` dành cho TUTOR, STUDENT, PARENT. Chỉ TUTOR thấy nút thêm, sửa, xóa. ADMIN ghi được lịch lặp qua API.

## API

| Method | Đường dẫn | Quyền ở gateway | RPC |
|---|---|---|---|
| POST | `/schedules` | ADMIN, TUTOR | `schedule.create` |
| POST | `/schedules/bulk` | ADMIN, TUTOR | `schedule.createBulk` |
| GET | `/schedules` | Đã đăng nhập | `schedule.getAll` |
| GET | `/schedules/class/:classId` | Đã đăng nhập | `schedule.getByClass` |
| GET | `/schedules/:id` | Đã đăng nhập | `schedule.getById` |
| PATCH | `/schedules/:id` | ADMIN, TUTOR | `schedule.update` |
| DELETE | `/schedules/:id` | ADMIN, TUTOR | `schedule.delete` |

## Dữ liệu vào

| Trường | Quy tắc |
|---|---|
| `classId` | Bắt buộc, không đổi được khi sửa |
| `dayOfWeek` | `MONDAY` đến `SUNDAY` |
| `startTime`, `endTime` | Dạng `HH:mm`, kết thúc sau bắt đầu |
| `format` | `ONLINE` (mặc định) hoặc `OFFLINE` |
| `location` | Tùy chọn |

Tạo nhiều: 1–7 lịch mỗi lần.

## Quy tắc nghiệp vụ

1. Danh sách sắp theo thứ trong tuần rồi đến giờ bắt đầu.
2. Cảnh báo khi lịch chồng giờ của cùng gia sư hoặc cùng lớp.
3. Trang lịch chỉ tải khoảng ngày đang xem, qua `startDate` và `endDate`.

## Mã lỗi

| HTTP | Mã trong code | Nội dung |
|---|---|---|
| 400 | `SCHEDULE_ID_MUST_BE_UUID` | ID lịch học phải là UUID |
| 400 | `TIME_RANGE_INVALID` | Giờ kết thúc phải sau giờ bắt đầu |
| 400 | `USER_ID_MUST_BE_UUID` | ID người dùng phải là UUID |
| 404 | `SCHEDULE_NOT_FOUND` | Không tìm thấy lịch học |

## Tiêu chí nghiệm thu

| # | Khi | Thì | Hiện trạng |
|---|---|---|---|
| 1 | PARENT mở `/schedule` | Thấy các buổi của con | Lỗi: luôn trống (V-02) |
| 2 | ADMIN hoặc PARENT gọi `GET /schedules` | Thấy lịch trong phạm vi của mình | Lỗi: PARENT luôn rỗng, ADMIN chỉ thấy lớp mình đứng tên (V-24) |
| 3 | Tạo lịch 19:00–18:00 | Bị từ chối | Đạt |
| 4 | Tạo hai lịch chồng giờ cho một gia sư | Có cảnh báo | Thiếu |
| 5 | Mở lịch của tháng này | Chỉ tải buổi trong khoảng đang xem | Thiếu: tải mọi buổi |
