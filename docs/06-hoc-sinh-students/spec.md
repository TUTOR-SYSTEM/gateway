# Học sinh

[← Mục lục](../spec-index.md) · Service: `user` · Yêu cầu: ACC-4..ACC-8 trong [SPEC.md](../SPEC.md) · Review code: [06](feature.md)

## Mục tiêu

Tạo hồ sơ học sinh gắn với đúng gia sư và phụ huynh, để các feature khác lấy đúng phạm vi.

## Vai trò và phạm vi

| Vai trò | Quyền |
|---|---|
| ADMIN | Mọi học sinh; được chọn gia sư; được xóa |
| TUTOR | Học sinh của mình; không xóa được |
| PARENT | Chỉ xem con mình qua `my-children` |

## Màn hình

`/students` và `/students/[id]`.

## API

| Method | Đường dẫn | Quyền ở gateway | RPC |
|---|---|---|---|
| GET | `/students/get-student-code` | ADMIN, TUTOR | `student.generateCode` |
| POST | `/students` | ADMIN, TUTOR | `student.create` |
| GET | `/students` | ADMIN, TUTOR | `student.findAll` |
| GET | `/students/parents` | ADMIN, TUTOR | `student.findParents` |
| GET | `/students/my-children` | PARENT | `student.findChildren` |
| GET | `/students/:id` | ADMIN, TUTOR | `student.findById` |
| PUT | `/students/:id/password` | ADMIN, TUTOR | `student.setPassword` |
| PUT | `/students/:id` | ADMIN, TUTOR | `student.update` |
| DELETE | `/students/:id` | ADMIN | `student.delete` |

ADMIN còn có nhóm route riêng:

| Method | Đường dẫn | Quyền ở gateway | RPC |
|---|---|---|---|
| POST | `/admin/students` | ADMIN | `admin.createStudent` |
| GET | `/admin/students` | ADMIN | `admin.listStudents` |
| GET | `/admin/students/:id` | ADMIN | `admin.getStudent` |
| PUT | `/admin/students/:id` | ADMIN | `admin.updateStudent` |
| DELETE | `/admin/students/:id` | ADMIN | `admin.deleteStudent` |

## Dữ liệu vào

| Trường | Tạo | Quy tắc |
|---|---|---|
| `studentName` | Bắt buộc | 1–255 ký tự |
| `email` | Bắt buộc ở UI và gateway | Không trùng |
| `tutorId` | Bắt buộc với ADMIN | Bị bỏ qua khi TUTOR gọi |
| `userCode` | Tùy chọn | Tối đa 6 ký tự, không trùng; bỏ trống thì tự sinh |
| `password`, `parentPassword` | Tùy chọn | Theo quy tắc mật khẩu chung |
| `gender`, `studentPhone`, `school` | Tùy chọn | `phone` tối đa 20, `school` tối đa 255 ký tự |
| `parentId` | Tùy chọn | Chọn phụ huynh có sẵn |
| `parentName`, `parentEmail`, `parentPhone`, `parentRelationship` | Tùy chọn | Tạo phụ huynh mới; quan hệ là `FATHER`, `MOTHER` hoặc `GUARDIAN` |

Danh sách nhận `page`, `limit` (tối đa 100), `search`, `tutorId`, `gender`, `isActive`. Cần thêm `classId`.

## Quy tắc nghiệp vụ

1. ADMIN phải chọn gia sư; TUTOR tạo thì học sinh thuộc chính TUTOR đó.
2. Mọi lớp của một học sinh phải cùng gia sư. Đổi gia sư khi học sinh còn lớp của gia sư khác bị từ chối.
3. Email phụ huynh trùng với phụ huynh của cùng gia sư thì liên kết vào người đó, tức là trường hợp anh chị em.
4. Email phụ huynh thuộc người khác thì báo lỗi ở trường `parentEmail`. Số lần dò email bị giới hạn theo giờ.
5. Phụ huynh mới có email nhận link tự đặt mật khẩu, hiệu lực 7 ngày.
6. Học sinh mới phải đổi mật khẩu ở lần đăng nhập đầu.
7. Xóa học sinh không xóa phụ huynh.

## Thông báo và email

Học sinh, phụ huynh và gia sư nhận thông báo khi có tài khoản học sinh mới. Học sinh nhận email có thông tin đăng nhập.

## Mã lỗi

| HTTP | Mã trong code | Nội dung |
|---|---|---|
| 400 | `ACCOUNT_ALREADY_EXISTS` | Không thể tạo tài khoản với thông tin này |
| 400 | `CLASS_TUTOR_CONFLICT` | Học sinh đang học lớp của gia sư khác nên không thể đổi gia sư quản lý. Hãy chuyển học sinh khỏi lớp đó trước. |
| 400 | `PARENT_EMAIL_UNAVAILABLE` | Không thể dùng email này cho phụ huynh |
| 400 | `STUDENT_CODE_EXISTS` | Mã học sinh đã tồn tại |
| 400 | `USER_ID_MUST_BE_UUID` | ID người dùng phải là UUID |
| 400, 422 | `VALIDATION_FAILED` | Dữ liệu không hợp lệ |
| 403 | `FORBIDDEN_USER_ACTION` | Bạn không có quyền thực hiện thao tác này trên người dùng này |
| 404 | `PARENT_NOT_FOUND` | Không tìm thấy phụ huynh |
| 404 | `STUDENT_NOT_FOUND` | Không tìm thấy học sinh |
| 404 | `TUTOR_NOT_FOUND` | Không tìm thấy gia sư |
| 409 | `UNABLE_TO_GENERATE_UNIQUE_CODE` | Không tạo được mã duy nhất, vui lòng thử lại |
| 409 | `UNABLE_TO_GENERATE_USERNAME` | Không tạo được tên đăng nhập duy nhất |
| 422 | `STUDENT_TUTOR_REQUIRED` | Vui lòng chọn gia sư quản lý |
| 429 | `TOO_MANY_PARENT_EMAIL_CHECKS` | Quá nhiều lần nhập email phụ huynh, vui lòng thử lại sau |
| 503 | `SECURITY_CHECK_UNAVAILABLE` | Hệ thống tạm thời chưa xử lý được yêu cầu, vui lòng thử lại |

## Tiêu chí nghiệm thu

| # | Khi | Thì | Hiện trạng |
|---|---|---|---|
| 1 | ADMIN tạo học sinh mà không chọn gia sư | Nhận 422, lỗi ở trường `tutorId` | Đạt |
| 2 | TUTOR gửi `tutorId` của người khác | Học sinh vẫn thuộc TUTOR đang đăng nhập | Đạt |
| 3 | Thêm em của học sinh đã có, cùng email phụ huynh | Hai em chung một phụ huynh | Đạt |
| 4 | TUTOR sửa phụ huynh đã liên kết | Bị từ chối | Đạt |
| 5 | Lọc danh sách theo lớp | Chỉ còn học sinh của lớp đó | Lỗi: bộ lọc bị bỏ qua (V-08) |
| 6 | Xóa học sinh có học phí hoặc bài làm | Theo Q3; đề xuất là 409 | Lỗi: dữ liệu bị xóa theo (V-04) |
