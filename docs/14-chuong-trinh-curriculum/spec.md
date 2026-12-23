# Chương trình học

[← Mục lục](../spec-index.md) · Service: `tutor` · Yêu cầu: CUR-1..CUR-4 trong [SPEC.md](../SPEC.md) · Review code: [14](feature.md)

## Mục tiêu

Gia sư soạn chương trình một lần rồi dùng lại cho nhiều lớp.

## Cấu trúc

Chương trình → chương → bài học. Bài học có thể nằm thẳng trong chương trình, không thuộc chương nào.

## Vai trò và phạm vi

Chủ sở hữu và ADMIN được ghi. Màn hình chỉ dành cho TUTOR.

Mọi người đã đăng nhập đều đọc được mọi chương trình qua API; STUDENT và PARENT chỉ bị ẩn tệp bài tập. Phạm vi đọc cần chốt ở Q9.

## Màn hình

`/curriculum` và `/curriculum/[id]`.

## API

| Method | Đường dẫn | Quyền ở gateway | RPC |
|---|---|---|---|
| GET | `/curriculum/generate-code` | Đã đăng nhập | `curriculum.generateCode` |
| POST | `/curriculum` | ADMIN, TUTOR | `curriculum.create` |
| GET | `/curriculum` | Đã đăng nhập | `curriculum.getAll` |
| GET | `/curriculum/:id` | Đã đăng nhập | `curriculum.getById` |
| PUT | `/curriculum/:id` | ADMIN, TUTOR | `curriculum.update` |
| DELETE | `/curriculum/:id` | ADMIN, TUTOR | `curriculum.delete` |

Chương:

| Method | Đường dẫn | Quyền ở gateway | RPC |
|---|---|---|---|
| POST | `/chapters/:curriculumId` | ADMIN, TUTOR | `chapter.create` |
| GET | `/chapters` | Đã đăng nhập | `chapter.getAll` |
| GET | `/chapters/:id` | Đã đăng nhập | `chapter.getById` |
| PUT | `/chapters/:id` | ADMIN, TUTOR | `chapter.update` |
| DELETE | `/chapters/:id` | ADMIN, TUTOR | `chapter.delete` |

Bài học (tạo mới nhận `curriculumId` và `chapterId` ở query):

| Method | Đường dẫn | Quyền ở gateway | RPC |
|---|---|---|---|
| POST | `/curriculum/lessons` | ADMIN, TUTOR | `lesson.create` |
| GET | `/curriculum/lessons` | Đã đăng nhập | `lesson.getAll` |
| GET | `/curriculum/lessons/:id` | Đã đăng nhập | `lesson.getById` |
| PUT | `/curriculum/lessons/:id` | ADMIN, TUTOR | `lesson.update` |
| DELETE | `/curriculum/lessons/:id` | ADMIN, TUTOR | `lesson.delete` |

## Dữ liệu vào

| Đối tượng | Trường | Quy tắc |
|---|---|---|
| Chương trình | `subject` | Bắt buộc, 1–255 ký tự |
| | `code` | Dạng `MAT-463` hoặc 6 ký tự chữ hoa và số |
| | `grade`, `courseTime` | Bắt buộc; `courseTime` là năm học, ví dụ `2026-2027` |
| | `description` | Tùy chọn |
| Chương | `title`, `description`, `order` | `title` bắt buộc, 1–255 ký tự |
| Bài học | `title`, `description`, `order` | `title` bắt buộc, 1–255 ký tự |
| | `theoryUrls`, `exerciseUrls` | Mỗi danh sách tối đa 50 tệp |

## Quy tắc nghiệp vụ

1. Người không phải chủ sở hữu sửa hoặc xóa thì nhận 404, để không lộ là chương trình có tồn tại.
2. Chương của bài học phải thuộc cùng chương trình.
3. Không chuyển bài học sang chương trình khác khi sửa.
4. Chỉ gắn được tệp do mình tải lên hoặc đang có quyền xem.
5. Xóa chương trình đang có lớp dùng thì phải cảnh báo kèm số lớp.

## Mã lỗi

| HTTP | Mã trong code | Nội dung |
|---|---|---|
| 400 | `CURRICULUM_ID_INVALID` | ID chương trình học không hợp lệ |
| 400 | `USER_ID_MUST_BE_UUID` | ID người dùng phải là UUID |
| 400 | `USER_NOT_FOUND` | Không tìm thấy người dùng |
| 403 | `PERMISSION_DENIED` | Bạn không có quyền truy cập tài nguyên này |
| 404 | `CURRICULUM_NOT_FOUND` | Không tìm thấy chương trình học |
| 409 | `UNABLE_TO_GENERATE_UNIQUE_CODE` | Không tạo được mã duy nhất, vui lòng thử lại |

Riêng bài học:

| HTTP | Mã trong code | Nội dung |
|---|---|---|
| 400 | `CHAPTER_ID_MUST_BE_UUID` | chapterId phải là UUID hợp lệ |
| 400 | `CURRICULUM_ID_MUST_BE_UUID` | curriculumId phải là UUID hợp lệ |
| 400 | `LESSON_CHAPTER_MISMATCH` | Chương không thuộc chương trình học đã chọn |
| 400 | `LESSON_ID_INVALID` | ID bài học không hợp lệ |
| 400 | `USER_ID_MUST_BE_UUID` | ID người dùng phải là UUID |
| 400 | `VALIDATION_FAILED` | Dữ liệu không hợp lệ |
| 404 | `CURRICULUM_NOT_FOUND` | Không tìm thấy chương trình học |
| 404 | `LESSON_NOT_FOUND` | Không tìm thấy bài học |

## Tiêu chí nghiệm thu

| # | Khi | Thì | Hiện trạng |
|---|---|---|---|
| 1 | TUTOR sửa chương trình của người khác | Nhận 404 | Đạt |
| 2 | Gắn bài học vào chương của chương trình khác | Nhận 400 | Đạt |
| 3 | STUDENT đọc bài học | Không thấy tệp bài tập | Đạt |
| 4 | Tạo chương trình kèm `gradesId` | Giá trị được lưu, hoặc trường bị bỏ khỏi API | Lỗi: nhận nhưng luôn lưu trống |
| 5 | Xóa chương trình có 2 lớp đang dùng | Cảnh báo nêu 2 lớp | Thiếu |
