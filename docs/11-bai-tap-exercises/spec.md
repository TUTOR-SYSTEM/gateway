# Bài tập

[← Mục lục](../spec-index.md) · Service: `tutor` · Yêu cầu: EXE-1..EXE-5 trong [SPEC.md](../SPEC.md) · Review code: [11](feature.md)

## Mục tiêu

Học sinh nhận bài, nộp bài và nhận kết quả. Gia sư chấm và yêu cầu làm lại khi cần.

## Vai trò và phạm vi

| Vai trò | Quyền |
|---|---|
| TUTOR | Giao, chấm và yêu cầu làm lại với bài mình phụ trách |
| STUDENT | Xem và nộp bài của mình |
| PARENT | Xem bài của con |
| ADMIN | Mọi bài |

## Màn hình

Tất cả nằm dưới `/classes/[id]/sessions/[sessionId]`: `/exercise` (nộp bài), `/submissions` (danh sách bài nộp), `/submissions/[exerciseId]` (chấm bài).

## API

| Method | Đường dẫn | Quyền ở gateway | RPC |
|---|---|---|---|
| POST | `/exercises` | ADMIN, TUTOR, STUDENT | `exercise.create` |
| GET | `/exercises` | Đã đăng nhập | `exercise.getAll` |
| GET | `/exercises/:id` | Đã đăng nhập | `exercise.getById` |
| PATCH | `/exercises/:id/submit` | Đã đăng nhập | `exercise.submit` |
| PATCH | `/exercises/:id/grade` | ADMIN, TUTOR | `exercise.grade` |
| PATCH | `/exercises/:id/request-resubmit` | ADMIN, TUTOR | `exercise.requestResubmit` |

## Dữ liệu vào

| Thao tác | Trường | Quy tắc |
|---|---|---|
| Giao bài | `tutorId`, `studentId` | Bắt buộc |
| | `sessionId`, `lessonId` | Tùy chọn |
| | `issueUrls`, `exerciseUrls` | Đề và bài làm, mỗi danh sách tối đa 20 tệp |
| Nộp bài | `exerciseUrls` | 1–20 tệp |
| Chấm | `score` | Số từ 0 đến 10 |
| | `comment` | Tối đa 2000 ký tự |
| | `answerKeyUrls` | Tối đa 5 tệp đáp án |
| Yêu cầu làm lại | `comment` | Tối đa 2000 ký tự |

`key` của tệp phải bắt đầu bằng `uploads/` hoặc `submissions/`. Danh sách nhận `page`, `limit`, `sessionId`, `studentId`, `classId`, `tutorId`.

## Trạng thái

| Từ | Hành động | Sang |
|---|---|---|
| (chưa có) | Buổi kết thúc, hoặc gia sư giao tay | `ASSIGNED` |
| `ASSIGNED`, `RESUBMIT` | Học sinh nộp | `SUBMITTED` |
| `SUBMITTED` | Học sinh nộp lại trước khi chấm | `SUBMITTED`, thay tệp cũ |
| `SUBMITTED`, `RESUBMIT`, `GRADED` | Gia sư chấm | `GRADED` |
| `SUBMITTED`, `GRADED` | Gia sư yêu cầu làm lại | `RESUBMIT` |

## Quy tắc nghiệp vụ

1. Mỗi học sinh có tối đa một bài cho một buổi.
2. Bài `ASSIGNED` chưa nộp thì không chấm và không yêu cầu làm lại được.
3. Bài `GRADED` không nộp lại được, trừ khi gia sư yêu cầu làm lại.
4. Đã công bố đáp án thì không yêu cầu làm lại được nữa.
5. Học sinh và phụ huynh chỉ thấy đáp án khi bài `GRADED`.
6. Yêu cầu làm lại phải xóa điểm cũ.
7. Nộp trễ xử lý theo Q5; hiện server không kiểm hạn.

## Thông báo

| Sự kiện | Người nhận |
|---|---|
| Bài mới | Học sinh |
| Học sinh nộp bài | Gia sư |
| Đã chấm, kèm điểm | Học sinh |
| Yêu cầu nộp lại, kèm nhận xét | Học sinh |

## Mã lỗi

| HTTP | Mã trong code | Nội dung |
|---|---|---|
| 400 | `EXERCISE_ALREADY_GRADED` | Bài tập đã được chấm — không thể nộp lại |
| 400 | `EXERCISE_NOT_SUBMITTED` | Học sinh chưa nộp bài tập — không thể chấm |
| 400 | `ID_MUST_BE_UUID` | ID phải là UUID |
| 400 | `STUDENT_NOT_IN_CLASS` | Học sinh chưa ghi danh vào lớp này |
| 400 | `TUTOR_NOT_FOUND` | Không tìm thấy gia sư |
| 400 | `USER_NOT_A_STUDENT` | Người dùng không phải học sinh |
| 403 | `EXERCISE_GRADE_NOT_ALLOWED` | Chỉ gia sư phụ trách mới được chấm bài tập này |
| 403 | `EXERCISE_RE_SUBMIT_NOT_ALLOWED` | Bạn chỉ có thể nộp lại bài tập của chính mình |
| 403 | `EXERCISE_SUBMIT_NOT_ALLOWED` | Bạn không thể nộp bài tập này |
| 404 | `EXERCISE_NOT_FOUND` | Không tìm thấy bài tập |
| 404 | `LESSON_NOT_FOUND` | Không tìm thấy bài học |
| 404 | `USER_NOT_FOUND` | Không tìm thấy người dùng |
| 409 | `EXERCISE_ALREADY_SUBMITTED` | Bài tập đã được nộp cho buổi học này |
| 409 | `EXERCISE_ANSWER_KEY_RELEASED` | Học sinh đã xem đáp án — không thể yêu cầu nộp lại |
| 409 | `EXERCISE_RESUBMIT_REQUIRED` | Bài tập đang yêu cầu nộp lại — học sinh hãy dùng chức năng nộp bài |

## Tiêu chí nghiệm thu

| # | Khi | Thì | Hiện trạng |
|---|---|---|---|
| 1 | Gia sư giao bài thủ công | Bài có trạng thái `ASSIGNED` | Lỗi: thành `SUBMITTED` (V-16) |
| 2 | Nộp lần đầu với danh sách tệp rỗng | Bị từ chối | Lỗi: `POST /exercises` vẫn nhận (V-16) |
| 3 | Chấm 10.5 điểm | Nhận 422 | Đạt |
| 4 | Gia sư khác chấm bài | Nhận 403 | Đạt |
| 5 | STUDENT xem bài chưa chấm | Không có tệp đáp án trong kết quả | Đạt |
| 6 | Yêu cầu làm lại bài đã có điểm | Điểm cũ bị xóa | Lỗi (V-20) |
| 7 | Yêu cầu làm lại sau khi công bố đáp án | Nhận 409 | Đạt |
