# Báo cáo học tập

[← Mục lục](../feature-index.md) · Spec: F-A8 ([SPECS.md](../../../ui/docs/SPECS.md))

## Phạm vi

Chỉ ADMIN.

**Luồng:** UI `/reports` → gateway `reports/learning/*` → `report.*` → `tutor`

## API

| Method | Đường dẫn | Quyền |
|---|---|---|
| GET | `/reports/learning/summary` | ADMIN |
| GET | `/reports/learning/attendance-trend` | ADMIN |
| GET | `/reports/learning/classes` | ADMIN |

## File chính

- [`ui/components/reports/reports-page.tsx`](<../../../ui/components/reports/reports-page.tsx>)
- [`tutor/src/features/report/report.service.ts`](<../../../tutor/src/features/report/report.service.ts>)
- [`tutor/src/features/report/report.repository.ts`](<../../../tutor/src/features/report/report.repository.ts>)

## Module gateway

Controller: [`src/features/report/report.controller.ts`](../../src/features/report/report.controller.ts)

| Route | Quyền ở gateway | RPC pattern → queue |
|---|---|---|
| `GET /reports/learning/summary` | ADMIN | `report.summary` → `tutor_queue` |
| `GET /reports/learning/attendance-trend` | ADMIN | `report.attendanceTrend` → `tutor_queue` |
| `GET /reports/learning/classes` | ADMIN | `report.classList` → `tutor_queue` |

## Lỗi và rủi ro

### 20-1. Tỷ lệ nộp bài tính cả bài chưa nộp

**Mức:** Cao · **Bằng chứng:** Đọc code

Mọi trạng thái trừ `RESUBMIT` được tính là đã nộp, gồm cả `ASSIGNED`. Tỷ lệ gần như luôn cao giả.

- **Vị trí:** [`tutor/src/features/report/report.repository.ts:59`](<../../../tutor/src/features/report/report.repository.ts#L59>), [`tutor/src/features/report/report.repository.ts:140`](<../../../tutor/src/features/report/report.repository.ts#L140>)
- **Cách sửa:** Chỉ tính `SUBMITTED` và `GRADED`; quyết định rõ cách tính `RESUBMIT`.

### 20-2. “Tỷ lệ chuyên cần” không dùng dữ liệu điểm danh

**Mức:** Trung bình · **Bằng chứng:** Đọc code

Công thức là số buổi hoàn thành trên tổng buổi hoàn thành và hủy.

- **Vị trí:** [`tutor/src/features/report/report.repository.ts:38`](<../../../tutor/src/features/report/report.repository.ts#L38>), [`tutor/src/features/report/report.repository.ts:178`](<../../../tutor/src/features/report/report.repository.ts#L178>)
- **Cách sửa:** Tính từ bảng điểm danh, hoặc đổi tên chỉ số.

### 20-3. Tiến độ trung bình bỏ lớp 0%

**Mức:** Trung bình · **Bằng chứng:** Đọc code

Trung bình cao hơn thực tế.

- **Vị trí:** [`tutor/src/features/report/report.service.ts:31`](<../../../tutor/src/features/report/report.service.ts#L31>)
- **Cách sửa:** Tính cả lớp 0%; chỉ bỏ lớp chưa gắn chương trình.

## Lệch so với SPECS

- SPECS F-A8 ghi trang không có trong menu; menu ADMIN hiện đã có.
