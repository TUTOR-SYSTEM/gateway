# Lịch

[← Mục lục](../feature-index.md) · Spec: F-T7, F-S8, F-P6 ([SPECS.md](../../../ui/docs/SPECS.md))

## Phạm vi

TUTOR thêm/sửa/xóa; STUDENT/PARENT xem.

**Luồng:** UI `/schedule` vẽ từ `GET /sessions`. `/schedules` là lịch lặp hằng tuần, dùng trong tạo/sửa lớp.

## API

| Method | Đường dẫn | Quyền |
|---|---|---|
| GET | /schedules · /schedules/:id · /schedules/class/:classId | Theo quyền |
| POST | /schedules · /schedules/bulk | ADMIN, TUTOR |
| PATCH/DELETE | `/schedules/:id` | ADMIN, TUTOR |

## File chính

- [`ui/app/(app)/schedule/page.tsx`](<../../../ui/app/(app)/schedule/page.tsx>)
- [`ui/components/schedule/schedule-form-dialog.tsx`](<../../../ui/components/schedule/schedule-form-dialog.tsx>)
- [`tutor/src/features/schedule/schedule.repository.ts`](<../../../tutor/src/features/schedule/schedule.repository.ts>)

## Module gateway

Controller: [`src/features/schedule/schedule.controller.ts`](../../src/features/schedule/schedule.controller.ts)

| Route | Quyền ở gateway | RPC pattern → queue |
|---|---|---|
| `POST /schedules` | ADMIN, TUTOR | `schedule.create` → `tutor_queue` |
| `POST /schedules/bulk` | ADMIN, TUTOR | `schedule.createBulk` → `tutor_queue` |
| `GET /schedules` | Đã đăng nhập | `schedule.getAll` → `tutor_queue` |
| `GET /schedules/class/:classId` | Đã đăng nhập | `schedule.getByClass` → `tutor_queue` |
| `GET /schedules/:id` | Đã đăng nhập | `schedule.getById` → `tutor_queue` |
| `PATCH /schedules/:id` | ADMIN, TUTOR | `schedule.update` → `tutor_queue` |
| `DELETE /schedules/:id` | ADMIN, TUTOR | `schedule.delete` → `tutor_queue` |

## Lỗi và rủi ro

### 13-1. Lịch của phụ huynh luôn trống

**Mức:** Cao · **Bằng chứng:** Đọc code

Trang lấy dữ liệu từ `/sessions`, nơi chưa hỗ trợ PARENT. Cùng nguyên nhân với file 09.

- **Vị trí:** [`ui/app/(app)/schedule/page.tsx:448`](<../../../ui/app/(app)/schedule/page.tsx#L448>), [`tutor/src/features/session/session.repository.ts:73`](<../../../tutor/src/features/session/session.repository.ts#L73>)
- **Cách sửa:** Sửa ở `session.repository.ts`; không cần sửa UI.

### 13-2. `GET /schedules` trả rỗng cho ADMIN và PARENT

**Mức:** Trung bình · **Bằng chứng:** Đọc code

Truy vấn không xét role.

- **Vị trí:** [`tutor/src/features/schedule/schedule.repository.ts:49`](<../../../tutor/src/features/schedule/schedule.repository.ts#L49>)
- **Cách sửa:** Thêm nhánh theo role.

### 13-3. Không cảnh báo trùng giờ

**Mức:** Trung bình · **Bằng chứng:** Đọc code

Có thể tạo hai lịch chồng giờ cho cùng lớp hoặc cùng gia sư.

- **Vị trí:** [`tutor/src/features/schedule/schedule.repository.ts`](<../../../tutor/src/features/schedule/schedule.repository.ts>)
- **Cách sửa:** Kiểm chồng giờ khi tạo và sửa.

### 13-4. Tải mọi buổi từ trước đến nay

**Mức:** Thấp · **Bằng chứng:** Đọc code

Trang chậm dần theo thời gian.

- **Vị trí:** [`ui/app/(app)/schedule/page.tsx:448`](<../../../ui/app/(app)/schedule/page.tsx#L448>)
- **Cách sửa:** Truyền `startDate`/`endDate`; API đã hỗ trợ.

## Lệch so với SPECS

- SPECS F-T7 ghi dialog lịch sửa lịch lặp hằng tuần. Thực tế `ScheduleFormDialog` tạo và sửa từng buổi học.
- SPECS F-P6 ghi lịch lấy từ `/schedules`; thực tế là `/sessions`.

## Phần đang tốt

- Nút thêm/sửa/xóa chỉ hiện cho TUTOR.
