# Known issues — test-monitor run (2026-10-11)

Trạng thái sau một vòng smoke (353 case đọc + auth) và regression (309 case ghi/validation):
smoke **350/353**, regression **309/309**.

> Rà lại 2026-12-23 (đọc code, không chạy lại bộ test): đã bỏ mục `get-student-code` (gateway gọi `student.generateCode`, `user` đã có handler) và mục `request_logs` (đã xóa toàn bộ log request). Lỗi theo tính năng: [docs/feature-index.md](docs/feature-index.md). Các case dưới đây còn FAIL và được giữ để theo dõi.

## Smoke còn FAIL

| Case | Kết quả | Nguyên nhân | Loại |
| --- | --- | --- | --- |
| `POST /emails/test` (trước là `GET /emails`) | 500 | Resend từ chối gửi: domain `gmail.com` chưa verify. Route gửi mail thật. | Cấu hình bên ngoài |
| `GET /upload/download` | 400 | Case `valid` không có `key` hợp lệ. Cần một object thật trong R2 (hoặc case riêng cho 404). | Thiếu dữ liệu test |

## Lỗi thật chưa sửa (ngoài phạm vi lượt này)

- **`POST /curriculum` với `gradesId` không tồn tại → 500** (vi phạm FK `grade_id`, không map sang 4xx). Lỗi ở tutor-service `curriculum.repository`: cần kiểm tra grade tồn tại trước khi insert.
- **Luồng success của method ghi chưa có case.** Generator chỉ sinh case `valid` cho GET, nên create/update/delete thành công chưa được regression tự động kiểm tra.
- **Dữ liệu seed và test**: `seed-edu-flow.ts` đã được sửa (thêm `code`, sửa route lesson, thêm schedule/tuition/notification). Scenario `GET /chapter/{id}` và `/curriculum/lessons/{id}` dùng `value` cố định (id của bản ghi đã seed), sẽ sai nếu seed lại.

## Đã sửa trong lượt này (để đối chiếu)

- Gateway: contract query/body cho class, session, schedule, notification, exercise, curriculum, attendance; tuition thiếu `userId`; upload download thiếu key (400); `admin/students/:id` và `admin/tutors/:id` dùng `user.getDetailUser`; `student` detail; `classes/:id/students|materials|watches` gửi `id`; `notification.create` gửi `senderId`; `isRead` chỉ nhận `true|false`; `LessonModule` đăng ký trước `CurriculumModule` (fix route `/curriculum/lessons` bị `/curriculum/:id` che).
- tutor-service: `toDate` helper áp dụng cho các cột timestamp của class, session, tuition (fix lỗi `value.toISOString is not a function`).
- Scenario: expectation của `/kafka/error` và `/kafka/tutor/error` đổi thành 400 (route cố ý ném lỗi), `generate-code` đổi thành 201, một số path thêm query hợp lệ.
