# Nền tảng: gateway, RPC, bảo mật

[← Mục lục](README.md) · Spec: SPECS §1, §2 ([SPECS.md](../../ui/docs/SPECS.md))

## Phạm vi

Dùng chung cho mọi role. UI chỉ gọi gateway; gateway không có DB và chuyển tiếp qua RabbitMQ.

**Luồng:** UI (axios) → gateway `/api` (JWT, throttle, `RolesGuard`, Zod) → RabbitMQ → `user` / `tutor` (Prisma) / `third` (Drizzle, Redis, R2, email) → Postgres dùng chung

## File chính

- [`gateway/src/features/rabbitmq/rmq.producer.ts`](<../../gateway/src/features/rabbitmq/rmq.producer.ts>)
- [`ui/lib/axios/client.ts`](<../../ui/lib/axios/client.ts>)
- [`ui/lib/rbac/route-access.ts`](<../../ui/lib/rbac/route-access.ts>)

## Lỗi và rủi ro

### 00-1. UI gọi các route gateway không có, và không có kiểm tra tự động nào phát hiện

**Mức:** Trung bình · **Bằng chứng:** Đã chạy

Ba màn hình lỗi 404 (xem file 04 và 12) trong khi cả 5 repo đều qua typecheck và unit test.

- **Vị trí:** [`ui/lib/services/parent.service.ts:44`](<../../ui/lib/services/parent.service.ts#L44>), [`ui/lib/services/user.service.ts:118`](<../../ui/lib/services/user.service.ts#L118>), [`ui/components/grades/grades-page.tsx:494`](<../../ui/components/grades/grades-page.tsx#L494>)
- **Cách sửa:** Thêm contract test: so danh sách route UI gọi với controller gateway, và RPC pattern gateway gửi với handler ở service.

### 00-2. Schema Zod ở gateway và service là hai bản chép tay, đã lệch nhau

**Mức:** Trung bình · **Bằng chứng:** Đã chạy

Trường mới bị cắt âm thầm hoặc bị từ chối 422: `gender` của phụ huynh, `classId` của học sinh, `phone` của user.

- **Vị trí:** [`gateway/src/packages/entities/admin/admin.schema.ts:76`](<../../gateway/src/packages/entities/admin/admin.schema.ts#L76>), [`gateway/src/packages/entities/student/student.schema.ts:80`](<../../gateway/src/packages/entities/student/student.schema.ts#L80>)
- **Cách sửa:** Tách schema thành package dùng chung, hoặc thêm test so khóa giữa hai bản.

### 00-3. Lệch schema giữa các repo dùng chung một DB

**Mức:** Thấp · **Bằng chứng:** Đọc code

`tutor` coi `users.email` là bắt buộc còn `user` cho phép null (hậu quả ở file 07). Enum trạng thái bài tập ở `third` cũng thiếu `ASSIGNED`.

- **Vị trí:** [`tutor/prisma/schema.prisma:162`](<../../tutor/prisma/schema.prisma#L162>), [`user/prisma/schema.prisma:34`](<../../user/prisma/schema.prisma#L34>)
- **Cách sửa:** Chọn một nơi sở hữu schema và sinh các bản còn lại từ đó.

## Phần đang tốt

- Danh tính trong RPC được ký HMAC và chống phát lại qua Redis.
- JWT kiểm phiên trong Redis và từ chối khi Redis lỗi (fail-closed).
- Trừ `auth.facebookLogin` (route đã comment), mọi pattern gateway gửi đều có handler.

## Việc cần kiểm thêm

- ACL theo queue trên broker và policy cho DLQ phải cấu hình ngoài repo.
