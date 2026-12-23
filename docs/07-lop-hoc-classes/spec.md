# Lớp học và ghi danh

[← Mục lục](../spec-index.md) · Service: `tutor` · Yêu cầu: CLS-1..CLS-8 trong [SPEC.md](../SPEC.md) · Review code: [07](feature.md)

## Mục tiêu

Lớp là đơn vị trung tâm, nối gia sư, học sinh, chương trình, buổi học và học phí.

## Vai trò và phạm vi

| Vai trò | Xem | Ghi |
|---|---|---|
| ADMIN | Mọi lớp | Mọi lớp; được đổi gia sư |
| TUTOR | Lớp mình dạy | Lớp mình dạy |
| STUDENT | Lớp mình học | Không |
| PARENT | Lớp con học | Không |

## Màn hình

`/classes` và `/classes/[id]`.

## API

| Method | Đường dẫn | Quyền ở gateway | RPC |
|---|---|---|---|
| POST | `/classes` | ADMIN, TUTOR | `class.create` |
| PUT | `/classes/:id` | ADMIN, TUTOR | `class.update` |
| GET | `/classes/generate-code` | Đã đăng nhập | `class.generateCode` |
| GET | `/classes` | Đã đăng nhập | `class.getAll` |
| GET | `/classes/:id` | Đã đăng nhập | `class.getById` |
| POST | `/classes/:id/students` | ADMIN, TUTOR | `class.addStudents` |
| DELETE | `/classes/:id/students/:studentId` | ADMIN, TUTOR | `class.removeStudent` |
| GET | `/classes/:id/students` | Đã đăng nhập | `class.getStudents` |
| GET | `/classes/:id/materials` | Đã đăng nhập | `class.getMaterials` |
| GET | `/classes/:id/watches` | Đã đăng nhập | `class.getWatch` |
| DELETE | `/classes/:id` | ADMIN, TUTOR | `class.delete` |

## Dữ liệu vào

| Trường | Tạo | Quy tắc |
|---|---|---|
| `name`, `subject` | Bắt buộc | 1–255 ký tự |
| `code` | Bắt buộc | 1–50 ký tự, không trùng; lấy gợi ý từ `generate-code` |
| `tutorId` | Bắt buộc | Người có vai trò `TUTOR` hoặc `ADMIN` |
| `startTime`, `endTime` | Bắt buộc | Kết thúc sau bắt đầu |
| `tuition` | Tùy chọn | Từ 0, mặc định 0 |
| `status` | Tùy chọn | `OPEN` (mặc định), `UPCOMING`, `CLOSED` |
| `format` | Tùy chọn | `OFFLINE` (mặc định), `ONLINE` |
| `maxStudents` | Tùy chọn | 1–10, mặc định 10 |
| `curriculumId`, `location`, `description` | Tùy chọn | |

Thêm học sinh: `studentIds` gồm 1–100 mã. Danh sách nhận `page`, `limit`, `search`, `status`, `subject`, `studentsId`, `tutorId`.

## Quy tắc nghiệp vụ

1. TUTOR chỉ tạo lớp cho mình; ADMIN tạo cho gia sư bất kỳ.
2. TUTOR chỉ thêm học sinh của mình vào lớp. Mọi lớp của một học sinh phải cùng gia sư.
3. Vượt sĩ số thì từ chối cả yêu cầu, không thêm một phần.
4. Không xóa lớp còn học sinh hoặc có lịch sử học phí.
5. Chỉ ADMIN đổi gia sư. Khi đổi, buổi chưa kết thúc và bài chưa chấm chuyển sang gia sư mới.
6. STUDENT và PARENT không nhận email, số điện thoại của học sinh khác.
7. Danh sách sắp theo thứ tự cố định để không lặp hoặc sót lớp giữa các trang.

## Thông báo

| Sự kiện | Người nhận |
|---|---|
| Thêm học sinh vào lớp | Học sinh, phụ huynh và gia sư của lớp |
| Phân công gia sư | Gia sư |

## Mã lỗi

| HTTP | Mã trong code | Nội dung |
|---|---|---|
| 400 | `CLASS_CAPACITY_EXCEEDED` | Số học sinh vượt quá sĩ số tối đa của lớp |
| 400 | `CLASS_CODE_EXISTS` | Mã lớp học đã tồn tại |
| 400 | `CLASS_END_BEFORE_START` | Thời gian kết thúc phải sau thời gian bắt đầu |
| 400 | `CLASS_ID_MUST_BE_UUID` | ID lớp học phải là UUID |
| 400 | `CLASS_NAME_EXISTS` | Tên lớp học đã tồn tại |
| 400 | `CLASS_TUTOR_CONFLICT` | Học sinh đang học lớp của gia sư khác nên không thể thêm vào lớp này. Hãy chuyển học sinh khỏi lớp đó trước. |
| 400 | `TUTOR_ID_MUST_BE_UUID` | ID gia sư phải là UUID |
| 400 | `TUTOR_NOT_FOUND` | Không tìm thấy gia sư |
| 400 | `USER_ID_MUST_BE_UUID` | ID người dùng phải là UUID |
| 400 | `USER_NOT_A_STUDENT` | Người dùng không phải học sinh |
| 400 | `USER_NOT_FOUND` | Không tìm thấy người dùng |
| 400, 404 | `STUDENT_NOT_FOUND` | Không tìm thấy học sinh |
| 403 | `PERMISSION_DENIED` | Bạn không có quyền truy cập tài nguyên này |
| 404 | `CLASS_NOT_FOUND` | Không tìm thấy lớp học |
| 404 | `STUDENT_NOT_IN_CLASS` | Học sinh chưa ghi danh vào lớp này |
| 404 | `USER_NOT_EXIST` | Người dùng không tồn tại |
| 409 | `CLASS_HAS_STUDENTS` | Lớp còn học sinh đang tham gia, không thể xoá. Hãy xoá học sinh khỏi lớp trước. |
| 409 | `CLASS_HAS_TUITION_HISTORY` | Lớp còn lịch sử học phí, không thể xoá |
| 409 | `UNABLE_TO_GENERATE_UNIQUE_CODE` | Không tạo được mã duy nhất, vui lòng thử lại |

## Tiêu chí nghiệm thu

| # | Khi | Thì | Hiện trạng |
|---|---|---|---|
| 1 | Lớp tối đa 10, đang có 9, thêm 2 học sinh | Nhận 400, lớp vẫn có 9 | Đạt |
| 2 | TUTOR thêm học sinh của gia sư khác | Bị từ chối | Đạt |
| 3 | Xóa lớp còn học sinh | Nhận 409 | Đạt |
| 4 | STUDENT gọi `GET /classes` | Không có email, số điện thoại bạn cùng lớp | Lỗi (V-01) |
| 5 | ADMIN đổi gia sư | Gia sư mới chấm được bài chưa chấm | Lỗi (V-03) |
| 6 | Lật qua hai trang danh sách | Không lớp nào lặp hoặc thiếu | Lỗi (V-19) |
| 7 | Hai gia sư đặt lớp trùng tên | Theo Q4 | Chờ chốt; hiện bị từ chối |
