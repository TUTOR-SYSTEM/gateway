# Quản lý phụ huynh

[← Mục lục](../feature-index.md) · Spec: F-A3 ([SPECS.md](../../../ui/docs/SPECS.md))

## Phạm vi

Chỉ ADMIN.

**Luồng:** UI `/parents` → gateway `admin/parents` → `admin.*Parent` → `user`. Liên kết con dùng `PUT /admin/students/:id`.

## API

| Method | Đường dẫn | Quyền |
|---|---|---|
| GET/POST | `/admin/parents` | ADMIN |
| PUT | `/admin/parents/:id/password` | ADMIN |
| PUT/DELETE | `/admin/parents/:id` | **Không có route** |

## File chính

- [`ui/components/parents/parents-page.tsx`](<../../../ui/components/parents/parents-page.tsx>)
- [`ui/lib/services/parent.service.ts`](<../../../ui/lib/services/parent.service.ts>)
- [`gateway/src/features/admin/admin.controller.ts`](<../../src/features/admin/admin.controller.ts>)
- [`gateway/src/packages/entities/admin/admin.schema.ts`](<../../src/packages/entities/admin/admin.schema.ts>)

## Module gateway

Controller: [`src/features/admin/admin.controller.ts`](../../src/features/admin/admin.controller.ts)

| Route | Quyền ở gateway | RPC pattern → queue |
|---|---|---|
| `POST /admin/parents` | ADMIN | `admin.createParent` → `user_queue` |
| `GET /admin/parents` | ADMIN | `admin.listParents` → `user_queue` |
| `PUT /admin/parents/:id/password` | ADMIN | `admin.setParentPassword` → `user_queue` |

## Lỗi và rủi ro

### 04-1. Thêm phụ huynh từ UI luôn bị 422

**Mức:** Cao · **Bằng chứng:** Đã chạy

UI luôn gửi `gender`, còn `createParentSchema` ở gateway là `.strict()` và không khai báo trường này. Chạy schema thật cho lỗi `Unrecognized key: "gender"`.

- **Vị trí:** [`ui/components/parents/parents-page.tsx:743`](<../../../ui/components/parents/parents-page.tsx#L743>), [`gateway/src/packages/entities/admin/admin.schema.ts:76`](<../../src/packages/entities/admin/admin.schema.ts#L76>)
- **Cách sửa:** Thêm `gender: z.enum([...]).optional()` vào schema gateway; `user` đã nhận sẵn.

### 04-2. Sửa và xóa phụ huynh trả 404

**Mức:** Cao · **Bằng chứng:** Đã chạy

Gateway `develop` không có `PUT/DELETE /admin/parents/:id`, dù `user` đã có handler. Route chỉ nằm ở commit `03c6691` trên nhánh `origin/chore/local-changes-2026-11-15`.

- **Vị trí:** [`ui/lib/services/parent.service.ts:40`](<../../../ui/lib/services/parent.service.ts#L40>), [`ui/lib/services/parent.service.ts:44`](<../../../ui/lib/services/parent.service.ts#L44>), [`gateway/src/features/admin/admin.controller.ts:262`](<../../src/features/admin/admin.controller.ts#L262>)
- **Cách sửa:** Đưa 33 dòng của commit đó vào `develop`, kèm test.

### 04-3. Gán con có thể thành công một phần

**Mức:** Trung bình · **Bằng chứng:** Đọc code

Mỗi học sinh là một request trong `Promise.all`. Một request lỗi thì các request khác vẫn đã ghi.

- **Vị trí:** [`ui/lib/services/parent.service.ts:51`](<../../../ui/lib/services/parent.service.ts#L51>)
- **Cách sửa:** Thêm endpoint gán theo danh sách, chạy trong một transaction.

### 04-4. Báo lỗi và báo thành công cùng lúc

**Mức:** Thấp · **Bằng chứng:** Đọc code

Gán học sinh lỗi vẫn hiện thông báo thêm thành công ngay sau thông báo lỗi.

- **Vị trí:** [`ui/components/parents/parents-page.tsx:357`](<../../../ui/components/parents/parents-page.tsx#L357>)
- **Cách sửa:** Dùng thông báo riêng cho trường hợp thành công một phần.

### 04-5. Tải toàn bộ học sinh để hiện cột “con”

**Mức:** Thấp · **Bằng chứng:** Đọc code

Trang chậm dần theo số học sinh.

- **Vị trí:** [`ui/components/parents/parents-page.tsx:130`](<../../../ui/components/parents/parents-page.tsx#L130>)
- **Cách sửa:** Trả danh sách con trong `GET /admin/parents`.

## Lệch so với SPECS

- SPECS §7 #18 ghi lỗi 422 khi tạo phụ huynh đã sửa ở gateway. Code hiện tại không có phần sửa đó.
