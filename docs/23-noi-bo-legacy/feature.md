# Trang nội bộ và mã cũ

[← Mục lục](../feature-index.md) · Spec: F-A9, §6 ([SPECS.md](../../../ui/docs/SPECS.md))

## Phạm vi

ADMIN hoặc công cụ dev.

**Luồng:** `/flow-request`, `/api-gaps`, `/api/jev/*`, `course-progress`, `api-routes`

## API

| Method | Đường dẫn | Quyền |
|---|---|---|
| GET | /api-routes (catalog, kết quả) | ADMIN |
| GET/POST | /course-progress (kết quả, đồng bộ) | Theo quyền |
| POST | /api/jev/classify · /api/jev/triage (Next) | ADMIN, TUTOR |

## File chính

- [`ui/lib/jev/guard.ts`](<../../../ui/lib/jev/guard.ts>)
- [`ui/components/api-gaps/api-gaps-page.tsx`](<../../../ui/components/api-gaps/api-gaps-page.tsx>)
- [`ui/components/flow-request/flow-request.data.ts`](<../../../ui/components/flow-request/flow-request.data.ts>)
- [`ui/hooks/useQuery.hook.ts`](<../../../ui/hooks/useQuery.hook.ts>)

## Module gateway

Controller: [`src/features/api-routes/api-routes.controller.ts`](../../src/features/api-routes/api-routes.controller.ts), [`src/features/course-progress/course-progress.controller.ts`](../../src/features/course-progress/course-progress.controller.ts)

| Route | Quyền ở gateway | RPC pattern → queue |
|---|---|---|
| `GET /api-routes/catalog` | ADMIN | `apiRoutes.getCatalog` → `tutor_queue` |
| `GET /api-routes/results` | ADMIN | `apiRoutes.getResults` → `tutor_queue` |
| `PUT /api-routes/results/:id` | ADMIN | `apiRoutes.saveResult` → `tutor_queue` |
| `GET /course-progress/results` | Đã đăng nhập | `courseProgress.getResults` → `tutor_queue` |
| `PUT /course-progress/sync` | Đã đăng nhập | `courseProgress.sync` → `tutor_queue` |

## Lỗi và rủi ro

### 23-1. Báo cáo API gap là tệp tĩnh

**Mức:** Thấp · **Bằng chứng:** Đọc code

Trang phụ thuộc vào lần sinh cuối, không phản ánh code hiện tại.

- **Vị trí:** [`ui/lib/api-gaps/gap-report.json`](<../../../ui/lib/api-gaps/gap-report.json>), [`ui/components/api-gaps/api-gaps-page.tsx:8`](<../../../ui/components/api-gaps/api-gaps-page.tsx#L8>)
- **Cách sửa:** Sinh lại trong CI, hoặc thay bằng contract test ở file 00.

### 23-2. UI không gọi `course-progress` và `api-routes`

**Mức:** Thấp · **Bằng chứng:** Đọc code

Backend có API nhưng không tìm thấy nơi dùng trong UI.

- **Vị trí:** [`gateway/src/features/course-progress`](<../../src/features/course-progress>)
- **Cách sửa:** Xác nhận client khác có dùng không, rồi giữ hoặc xóa.

## Lệch so với SPECS

- SPECS §6 ghi `/api/jev/*` không xác thực token. Code đã xác thực qua gateway, kiểm role, giới hạn tần suất và tắt trên production.

## Phần đang tốt

- `/api/jev/*` trả 404 trên production trừ khi bật `JEV_ENABLED`.
