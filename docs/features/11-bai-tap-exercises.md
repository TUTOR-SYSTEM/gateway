# Bài tập: giao, nộp, chấm

[← Mục lục](README.md) · Spec: F-T5, F-T6, F-S5 ([SPECS.md](../../ui/docs/SPECS.md))

## Phạm vi

TUTOR giao và chấm; STUDENT nộp; PARENT xem.

**Luồng:** Kết thúc buổi → tạo bài `ASSIGNED` → học sinh nộp (`SUBMITTED`) → `GRADED` hoặc `RESUBMIT`

## API

| Method | Đường dẫn | Quyền |
|---|---|---|
| GET | /exercises · /exercises/:id | Theo quyền |
| POST | `/exercises` | ADMIN, TUTOR, STUDENT |
| PATCH | `/exercises/:id/submit` | Chủ bài |
| PATCH | /exercises/:id/grade · /request-resubmit | ADMIN, TUTOR |

## File chính

- [`ui/components/classes/page/exercise-submit-page.tsx`](<../../ui/components/classes/page/exercise-submit-page.tsx>)
- [`ui/components/classes/components/exercise-grade-workspace.tsx`](<../../ui/components/classes/components/exercise-grade-workspace.tsx>)
- [`tutor/src/features/exercise/exercise.service.ts`](<../../tutor/src/features/exercise/exercise.service.ts>)
- [`tutor/src/packages/entities/exercise/exercise.schema.ts`](<../../tutor/src/packages/entities/exercise/exercise.schema.ts>)

## Lỗi và rủi ro

### 11-1. Gia sư giao bài qua POST bị ghi thành đã nộp

**Mức:** Trung bình · **Bằng chứng:** Đọc code

Trạng thái luôn là `SUBMITTED`; bài `ASSIGNED` sẵn có cũng bị đổi và mất đề.

- **Vị trí:** [`tutor/src/features/exercise/exercise.service.ts:279`](<../../tutor/src/features/exercise/exercise.service.ts#L279>), [`tutor/src/features/exercise/exercise.service.ts:257`](<../../tutor/src/features/exercise/exercise.service.ts#L257>)
- **Cách sửa:** Tách thao tác giao bài khỏi nộp bài, đặt trạng thái theo role.

### 11-2. Nộp được bài không có tệp, ở buổi bất kỳ trạng thái

**Mức:** Trung bình · **Bằng chứng:** Đọc code

API nhận danh sách tệp rỗng. UI chặn tệp rỗng nhưng vẫn cho nộp ở buổi chưa diễn ra.

- **Vị trí:** [`tutor/src/packages/entities/exercise/exercise.schema.ts:31`](<../../tutor/src/packages/entities/exercise/exercise.schema.ts#L31>), [`ui/components/classes/page/exercise-submit-page.tsx:346`](<../../ui/components/classes/page/exercise-submit-page.tsx#L346>)
- **Cách sửa:** Bắt buộc ít nhất một tệp với STUDENT và kiểm trạng thái buổi ở service.

### 11-3. Yêu cầu làm lại vẫn giữ điểm cũ

**Mức:** Thấp · **Bằng chứng:** Đọc code

Bảng điểm vẫn tính điểm của bài đang phải làm lại.

- **Vị trí:** [`tutor/src/features/exercise/exercise.service.ts`](<../../tutor/src/features/exercise/exercise.service.ts>)
- **Cách sửa:** Xóa `score` và `gradedAt`, hoặc chỉ tính bài `GRADED`.

### 11-4. Màn bài tập gia sư là dữ liệu mẫu, không dùng

**Mức:** Thấp · **Bằng chứng:** Đọc code

Không trang nào render component này; chỉ là mã chết.

- **Vị trí:** [`ui/components/practice/tutor-assignments-view.tsx`](<../../ui/components/practice/tutor-assignments-view.tsx>), [`ui/components/practice/practice-shared.tsx:102`](<../../ui/components/practice/practice-shared.tsx#L102>)
- **Cách sửa:** Xóa component và các hằng `MOCK_*`.

## Phần đang tốt

- Điểm được giới hạn 0–10.
- Tệp nộp được kiểm quyền sở hữu.
