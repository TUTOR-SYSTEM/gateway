# Điểm danh

[← Mục lục](../spec-index.md) · Service: `tutor` · Yêu cầu: ATT-1..ATT-3 trong [SPEC.md](../SPEC.md) · Review code: [10](feature.md)

## Mục tiêu

Ghi nhận từng học sinh có mặt hay vắng ở mỗi buổi, làm nguồn cho báo cáo chuyên cần.

## Vai trò và phạm vi

Gia sư của lớp và ADMIN điểm danh. STUDENT chỉ xem dòng của mình; PARENT chỉ xem dòng của con.

## Màn hình

Phần điểm danh trong `/classes/[id]/sessions/[sessionId]`.

## API

| Method | Đường dẫn | Quyền ở gateway | RPC |
|---|---|---|---|
| GET | `/attendances/session/:sessionId` | Đã đăng nhập | `attendance.getBySession` |
| PUT | `/attendances` | ADMIN, TUTOR | `attendance.upsert` |

## Dữ liệu vào

| Trường | Quy tắc |
|---|---|
| `sessionId`, `studentId` | Bắt buộc, UUID |
| `present` | Bắt buộc, `true` hoặc `false` |
| `note` | Tùy chọn, tối đa 500 ký tự |

## Quy tắc nghiệp vụ

1. Mỗi học sinh có một dòng cho mỗi buổi. Gọi lại thì cập nhật dòng cũ.
2. Chỉ điểm danh học sinh trong danh sách lớp.
3. Buổi `COMPLETED` thì khóa điểm danh.
4. Buổi `CANCELLED` không điểm danh được.
5. Ghi chú vắng mặt là thông tin riêng, không trả cho học sinh khác.
6. Em chưa được điểm danh trả về `present: false` và `markedAt: null`. UI phải hiện là chưa điểm danh, không phải vắng.

## Mã lỗi

| HTTP | Mã trong code | Nội dung |
|---|---|---|
| 400 | `ID_MUST_BE_UUID` | ID phải là UUID |
| 403 | `ATTENDANCE_MARK_NOT_ALLOWED` | Chỉ gia sư phụ trách mới được điểm danh buổi học này |
| 404 | `STUDENT_NOT_FOUND` | Không tìm thấy học sinh |
| 409 | `ATTENDANCE_SESSION_ENDED` | Buổi học đã kết thúc, không thể chỉnh sửa điểm danh |

## Tiêu chí nghiệm thu

| # | Khi | Thì | Hiện trạng |
|---|---|---|---|
| 1 | Điểm danh cùng một em hai lần | Chỉ có một dòng, giữ giá trị sau | Đạt |
| 2 | Điểm danh sau khi buổi kết thúc | Nhận 409 | Đạt |
| 3 | STUDENT xem điểm danh của buổi | Chỉ thấy dòng của mình | Lỗi: thấy cả lớp (V-01) |
| 4 | Điểm danh buổi đã hủy | Bị từ chối | Lỗi (V-21) |
