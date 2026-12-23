# Tổng quan

[← Mục lục](../feature-index.md) · Spec: F-A1, F-S1, F-P1 ([SPECS.md](../../../ui/docs/SPECS.md))

## Phạm vi

ADMIN, TUTOR, STUDENT, PARENT; dữ liệu lọc theo role ở `tutor`.

**Luồng:** UI `/` → `GET /dashboard/overview` → `dashboard.overview` → `tutor`

## API

| Method | Đường dẫn | Quyền |
|---|---|---|
| GET | `/dashboard/overview` | Mọi role |

## File chính

- [`ui/app/(app)/page.tsx`](<../../../ui/app/(app)/page.tsx>)
- [`tutor/src/features/dashboard/dashboard.service.ts`](<../../../tutor/src/features/dashboard/dashboard.service.ts>)
- [`tutor/src/features/dashboard/dashboard.repository.ts`](<../../../tutor/src/features/dashboard/dashboard.repository.ts>)

## Module gateway

Controller: [`src/features/dashboard/dashboard.controller.ts`](../../src/features/dashboard/dashboard.controller.ts)

| Route | Quyền ở gateway | RPC pattern → queue |
|---|---|---|
| `GET /dashboard/overview` | Đã đăng nhập | `dashboard.overview` → `tutor_queue` |

## Lỗi và rủi ro

### 02-1. Mốc ngày, tuần, tháng theo giờ máy chủ

**Mức:** Trung bình · **Bằng chứng:** Đọc code

Không thấy cấu hình `TZ`. Container chạy UTC sẽ lệch 7 giờ: từ 0h đến 7h sáng, “hôm nay” vẫn là hôm qua.

- **Vị trí:** [`tutor/src/features/dashboard/dashboard.service.ts:72`](<../../../tutor/src/features/dashboard/dashboard.service.ts#L72>), [`tutor/src/features/report/report.service.ts`](<../../../tutor/src/features/report/report.service.ts>)
- **Cách sửa:** Tính mốc theo `Asia/Ho_Chi_Minh`, không dựa vào giờ máy.

### 02-2. Doanh thu bỏ sót hóa đơn PAID không có ngày đóng

**Mức:** Trung bình · **Bằng chứng:** Đọc code

Truy vấn lọc theo `paid_date`, mà hóa đơn tạo thẳng ở trạng thái PAID không có ngày này (file 15).

- **Vị trí:** [`tutor/src/features/dashboard/dashboard.repository.ts:264`](<../../../tutor/src/features/dashboard/dashboard.repository.ts#L264>)
- **Cách sửa:** Sửa ở luồng tạo học phí và bổ sung ngày cho dữ liệu cũ.

### 02-3. ADMIN bấm link lịch thì bị chặn

**Mức:** Thấp · **Bằng chứng:** Đọc code

Dashboard dẫn mọi role tới `/schedule`, nhưng ADMIN không có quyền.

- **Vị trí:** [`ui/app/(app)/page.tsx:331`](<../../../ui/app/(app)/page.tsx#L331>), [`ui/lib/rbac/route-access.ts:37`](<../../../ui/lib/rbac/route-access.ts#L37>)
- **Cách sửa:** Ẩn link với ADMIN.

## Lệch so với SPECS

- SPECS §7 #11 ghi ADMIN/PARENT nhận số liệu của gia sư. Code đã sửa: phạm vi tính theo role.
