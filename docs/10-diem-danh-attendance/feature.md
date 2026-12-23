# Điểm danh

[← Mục lục](../feature-index.md) · Spec: F-T4, F-S4, F-P5 ([SPECS.md](../../../ui/docs/SPECS.md))

## Phạm vi

TUTOR ghi; STUDENT/PARENT xem của mình hoặc của con.

**Luồng:** UI chi tiết buổi → gateway `attendances` → `attendance.*` → `tutor`

## API

| Method | Đường dẫn | Quyền |
|---|---|---|
| GET | `/attendances/session/:sessionId` | Theo quyền trên buổi |
| PUT | `/attendances` | ADMIN, TUTOR |

## File chính

- [`tutor/src/features/attendance/attendance.service.ts`](<../../../tutor/src/features/attendance/attendance.service.ts>)
- [`ui/components/classes/page/session-detail-page.tsx`](<../../../ui/components/classes/page/session-detail-page.tsx>)
- [`ui/components/classes/page/exercise-submit-page.tsx`](<../../../ui/components/classes/page/exercise-submit-page.tsx>)

## Module gateway

Controller: [`src/features/attendance/attendance.controller.ts`](../../src/features/attendance/attendance.controller.ts)

| Route | Quyền ở gateway | RPC pattern → queue |
|---|---|---|
| `GET /attendances/session/:sessionId` | Đã đăng nhập | `attendance.getBySession` → `tutor_queue` |
| `PUT /attendances` | ADMIN, TUTOR | `attendance.upsert` → `tutor_queue` |

## Lỗi và rủi ro

### 10-1. Học sinh và phụ huynh xem được điểm danh cả lớp

**Mức:** Cao · **Bằng chứng:** Đọc code

API trả toàn bộ bản ghi kèm ghi chú vắng mặt; UI chỉ lọc ở trình duyệt.

- **Vị trí:** [`tutor/src/features/attendance/attendance.service.ts:42`](<../../../tutor/src/features/attendance/attendance.service.ts#L42>), [`ui/components/classes/page/exercise-submit-page.tsx:216`](<../../../ui/components/classes/page/exercise-submit-page.tsx#L216>)
- **Cách sửa:** Lọc ở server: STUDENT theo `userId`, PARENT theo con.

### 10-2. Điểm danh được cả buổi đã hủy hoặc chưa diễn ra

**Mức:** Thấp · **Bằng chứng:** Đọc code

Dữ liệu chuyên cần có thể sai.

- **Vị trí:** [`tutor/src/features/attendance/attendance.service.ts`](<../../../tutor/src/features/attendance/attendance.service.ts>)
- **Cách sửa:** Chỉ cho ghi khi buổi đang diễn ra hoặc đã kết thúc.

### 10-3. Học sinh rời lớp mất khỏi lịch sử

**Mức:** Thấp · **Bằng chứng:** Đọc code

Danh sách dựng từ sĩ số hiện tại.

- **Vị trí:** [`tutor/src/features/attendance/attendance.service.ts:42`](<../../../tutor/src/features/attendance/attendance.service.ts#L42>)
- **Cách sửa:** Ghép thêm các bản ghi điểm danh đã có.
