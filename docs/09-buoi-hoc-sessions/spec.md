# Buổi học

[← Mục lục](../spec-index.md) · Service: `tutor` · Yêu cầu: SES-1..SES-4 trong [SPEC.md](../SPEC.md) · Review code: [09](feature.md)

## Mục tiêu

Quản lý từng buổi dạy, từ lên lịch, giảng dạy đến kết thúc và giao bài tự động.

## Vai trò và phạm vi

| Vai trò | Xem | Ghi |
|---|---|---|
| ADMIN | Mọi buổi | Mọi buổi |
| TUTOR | Buổi của lớp mình | Buổi của lớp mình |
| STUDENT | Buổi của lớp mình học | Không |
| PARENT | Buổi của lớp con học | Không |

`GET /sessions/class/:classId` chỉ dành cho gia sư của lớp và ADMIN.

## Màn hình

`/sessions`, `/sessions/[id]` và `/classes/[id]/sessions/[sessionId]`.

## API

| Method | Đường dẫn | Quyền ở gateway | RPC |
|---|---|---|---|
| POST | `/sessions` | ADMIN, TUTOR | `session.create` |
| POST | `/sessions/bulk` | ADMIN, TUTOR | `session.createBulk` |
| GET | `/sessions` | Đã đăng nhập | `session.getAll` |
| GET | `/sessions/class/:classId` | Đã đăng nhập | `session.getByClass` |
| GET | `/sessions/:id` | Đã đăng nhập | `session.getById` |
| PUT | `/sessions/:id` | ADMIN, TUTOR | `session.update` |
| DELETE | `/sessions/:id` | ADMIN, TUTOR | `session.delete` |

## Dữ liệu vào

| Trường | Tạo | Quy tắc |
|---|---|---|
| `classId` | Bắt buộc | Không đổi được khi sửa |
| `sessionNumber` | Bắt buộc | Từ 1, không trùng trong lớp |
| `startAt`, `endAt` | Bắt buộc | Kết thúc sau bắt đầu |
| `title` | Tùy chọn | Tối đa 255 ký tự |
| `lessonId`, `tutorId` | Tùy chọn | `tutorId` phải là gia sư của lớp |
| `theoryUrls`, `exerciseUrls` | Tùy chọn | Mỗi danh sách tối đa 50 tệp; mỗi tệp có `name`, `url`, `key` |
| `exerciseDueAt` | Tùy chọn | Hạn nộp bài |
| `objectives`, `agenda` | Tùy chọn | `agenda` gồm `time`, `title`, `description` |
| `location`, `note`, `description`, `actualStartAt`, `actualEndAt` | Tùy chọn | |

Tạo nhiều buổi: `classId` và `sessions` gồm 1–50 buổi. Danh sách nhận `page`, `limit`, `search`, `status`, `classId`, `startDate`, `endDate`.

## Trạng thái

| Từ | Được chuyển sang |
|---|---|
| `SCHEDULED` | `ONGOING`, `COMPLETED`, `CANCELLED`, `POSTPONED` |
| `ONGOING` | `COMPLETED`, `CANCELLED` |
| `POSTPONED` | `SCHEDULED`, `CANCELLED` |
| `COMPLETED`, `CANCELLED` | Không chuyển tiếp |

Bảng này là yêu cầu. Server hiện chưa kiểm (V-13).

## Quy tắc nghiệp vụ

1. Khi buổi chuyển sang `COMPLETED` và có tệp bài tập, mỗi học sinh trong lớp chưa có bài sẽ nhận một bài `ASSIGNED`. Buổi không có tệp bài tập thì không giao bài.
2. Lưu trạng thái và giao bài nằm trong cùng một giao dịch.
3. STUDENT và PARENT không thấy `exerciseUrls` cho đến khi buổi `COMPLETED`.
4. Không xóa buổi `COMPLETED`.
5. Không đổi gia sư của buổi khi đã có bài nộp.
6. Chỉ gắn được tệp do mình tải lên hoặc đang có quyền xem.

## Thông báo

Gửi cho học sinh trong lớp:

| Sự kiện | Tiêu đề |
|---|---|
| Tạo buổi (một hoặc nhiều) | Lịch học mới |
| Hủy buổi | Buổi học bị hủy |
| Hoãn buổi | Buổi học được hoãn |
| Đổi giờ hoặc địa điểm | Buổi học thay đổi lịch/địa điểm |
| Kết thúc buổi có bài tập | Bài tập mới cần nộp |

Phụ huynh chưa nhận các thông báo này; xem Q6.

## Mã lỗi

| HTTP | Mã trong code | Nội dung |
|---|---|---|
| 400 | `SESSION_ID_MUST_BE_UUID` | ID buổi học phải là UUID |
| 400 | `TIME_RANGE_INVALID` | Giờ kết thúc phải sau giờ bắt đầu |
| 400 | `USER_ID_MUST_BE_UUID` | ID người dùng phải là UUID |
| 404 | `LESSON_NOT_FOUND` | Không tìm thấy bài học |
| 404 | `SESSION_NOT_FOUND` | Không tìm thấy buổi học |
| 404 | `TUTOR_NOT_FOUND` | Không tìm thấy gia sư |
| 409 | `SESSION_COMPLETED_DELETE_NOT_ALLOWED` | Không thể xoá buổi học đã kết thúc |
| 409 | `SESSION_NUMBER_DUPLICATE` | Số buổi học này đã tồn tại trong lớp |
| 409 | `SESSION_TUTOR_LOCKED` | Không thể đổi gia sư của buổi học đã có bài nộp |

## Tiêu chí nghiệm thu

| # | Khi | Thì | Hiện trạng |
|---|---|---|---|
| 1 | Kết thúc buổi có đề bài, lớp 5 học sinh | Tạo đúng 5 bài `ASSIGNED`, 5 em nhận thông báo | Đạt |
| 2 | Gửi lại yêu cầu kết thúc buổi | Không tạo thêm bài | Đạt |
| 3 | Tạo buổi trùng số trong lớp | Nhận 409 | Đạt |
| 4 | Hai yêu cầu cùng số buổi đến đồng thời | Chỉ một yêu cầu thành công | Lỗi: có thể trùng (V-21) |
| 5 | PARENT gọi `GET /sessions` | Thấy buổi của con | Lỗi: luôn rỗng (V-02) |
| 6 | ADMIN gọi `GET /sessions` | Thấy mọi buổi | Lỗi: chỉ thấy lớp mình đứng tên (V-24) |
| 7 | Đổi buổi `COMPLETED` về `SCHEDULED` | Bị từ chối | Lỗi (V-13) |
