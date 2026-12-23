# Học phí

[← Mục lục](../feature-index.md) · Spec: F-T11, F-S7, F-P3 ([SPECS.md](../../../ui/docs/SPECS.md))

## Phạm vi

TUTOR quản lý; STUDENT/PARENT xem.

**Luồng:** UI `/fees` → gateway `tuitions` → `tuition.*` → `tutor`

## API

| Method | Đường dẫn | Quyền |
|---|---|---|
| GET | /tuitions · /tuitions/:id | Theo quyền |
| GET | `/tuitions/summary` | ADMIN, TUTOR |
| POST | `/tuitions` | ADMIN, TUTOR |
| PUT/DELETE | `/tuitions/:id` | ADMIN, TUTOR |

## File chính

- [`ui/components/fees/tuitions-board.tsx`](<../../../ui/components/fees/tuitions-board.tsx>)
- [`ui/components/fees/family-fees-page.tsx`](<../../../ui/components/fees/family-fees-page.tsx>)
- [`ui/components/fees/tuition-detail-dialog.tsx`](<../../../ui/components/fees/tuition-detail-dialog.tsx>)
- [`tutor/src/features/tuition/tuition.service.ts`](<../../../tutor/src/features/tuition/tuition.service.ts>)
- [`tutor/src/features/tuition/tuition.repository.ts`](<../../../tutor/src/features/tuition/tuition.repository.ts>)

## Module gateway

Controller: [`src/features/tuition/tuition.controller.ts`](../../src/features/tuition/tuition.controller.ts)

| Route | Quyền ở gateway | RPC pattern → queue |
|---|---|---|
| `POST /tuitions` | ADMIN, TUTOR | `tuition.create` → `tutor_queue` |
| `GET /tuitions/summary` | ADMIN, TUTOR | `tuition.getSummary` → `tutor_queue` |
| `GET /tuitions` | Đã đăng nhập | `tuition.getAll` → `tutor_queue` |
| `GET /tuitions/:id` | Đã đăng nhập | `tuition.getById` → `tutor_queue` |
| `PUT /tuitions/:id` | ADMIN, TUTOR | `tuition.update` → `tutor_queue` |
| `DELETE /tuitions/:id` | ADMIN, TUTOR | `tuition.delete` → `tutor_queue` |

## Lỗi và rủi ro

### 15-1. Tạo hóa đơn PAID không có ngày đóng

**Mức:** Trung bình · **Bằng chứng:** Đọc code

Chỉ luồng cập nhật tự điền ngày. Hóa đơn tạo thẳng PAID không vào doanh thu dashboard.

- **Vị trí:** [`tutor/src/features/tuition/tuition.repository.ts:57`](<../../../tutor/src/features/tuition/tuition.repository.ts#L57>), [`tutor/src/features/tuition/tuition.service.ts:76`](<../../../tutor/src/features/tuition/tuition.service.ts#L76>)
- **Cách sửa:** Điền ngày hiện tại khi tạo; xóa ngày khi rời trạng thái PAID.

### 15-2. Số quá hạn khác nhau giữa các màn

**Mức:** Trung bình · **Bằng chứng:** Đọc code

Không có job chuyển sang `OVERDUE`. Bảng học phí tự tính theo hạn, còn summary, dashboard và dialog dùng trạng thái đã lưu.

- **Vị trí:** [`ui/components/fees/tuitions-board.tsx:38`](<../../../ui/components/fees/tuitions-board.tsx#L38>), [`ui/components/fees/tuition-pay-dialog.tsx:71`](<../../../ui/components/fees/tuition-pay-dialog.tsx#L71>)
- **Cách sửa:** Tính quá hạn ở server từ `dueDate`, dùng chung cho mọi màn.

### 15-3. Phụ huynh không thấy tài khoản nhận tiền

**Mức:** Trung bình · **Bằng chứng:** Đọc code

`GET /settings/payment` chỉ cho ADMIN/TUTOR, nên màn thanh toán không có QR. SPECS F-S7 đã ghi nhận thiếu này.

- **Vị trí:** [`ui/components/fees/tuition-pay-dialog.tsx:47`](<../../../ui/components/fees/tuition-pay-dialog.tsx#L47>), [`gateway/src/features/tutor-settings/tutor-settings.controller.ts:48`](<../../src/features/tutor-settings/tutor-settings.controller.ts#L48>)
- **Cách sửa:** Thêm API đọc tài khoản nhận tiền theo hóa đơn, có kiểm quyền trên hóa đơn.

### 15-4. Thẻ “học sinh” đếm số hóa đơn

**Mức:** Thấp · **Bằng chứng:** Đọc code

Số liệu sai khi một học sinh có nhiều hóa đơn.

- **Vị trí:** [`ui/components/fees/tuitions-board.tsx:305`](<../../../ui/components/fees/tuitions-board.tsx#L305>)
- **Cách sửa:** Đếm `studentId` duy nhất, hoặc đổi nhãn.

### 15-5. Có thể tạo trùng hóa đơn hoặc số tiền 0

**Mức:** Thấp · **Bằng chứng:** Đọc code

Server không kiểm hóa đơn trùng và chấp nhận số tiền 0; UI yêu cầu lớn hơn 0.

- **Vị trí:** [`tutor/src/features/tuition/tuition.service.ts`](<../../../tutor/src/features/tuition/tuition.service.ts>)
- **Cách sửa:** Kiểm trùng theo học sinh, lớp, kỳ; bắt buộc số tiền dương.

## Lệch so với SPECS

- SPECS F-T11 ghi chỉ lấy tối đa 100 bản ghi; UI đã lấy mọi trang.
- F-P3 còn đánh dấu 🚧; code đã lấy con từ `/students/my-children`.
