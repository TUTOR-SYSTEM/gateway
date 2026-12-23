# Nền tảng: gateway, RPC, bảo mật

[← Mục lục](../feature-index.md) · Spec: SPECS §1, §2 ([SPECS.md](../../../ui/docs/SPECS.md))

## Phạm vi

Dùng chung cho mọi role. UI chỉ gọi gateway; gateway không có DB và chuyển tiếp qua RabbitMQ.

**Luồng:** UI (axios) → gateway `/api` (JWT, throttle, `RolesGuard`, Zod) → RabbitMQ → `user` / `tutor` (Prisma) / `third` (Drizzle, Redis, R2, email) → Postgres dùng chung

## File chính

- [`gateway/src/features/rabbitmq/rmq.producer.ts`](<../../src/features/rabbitmq/rmq.producer.ts>)
- [`ui/lib/axios/client.ts`](<../../../ui/lib/axios/client.ts>)
- [`ui/lib/rbac/route-access.ts`](<../../../ui/lib/rbac/route-access.ts>)

## Module gateway

Controller: [`src/app.controller.ts`](../../src/app.controller.ts), [`src/features/redis/redis.controller.ts`](../../src/features/redis/redis.controller.ts)

| Route | Quyền ở gateway | RPC pattern → queue |
|---|---|---|
| `GET /` | Công khai | Không gọi RPC |
| `GET /kafka/emit` | ADMIN | `kafka.ping` → `user_queue` |
| `GET /kafka/send` | ADMIN | `kafka.send` → `user_queue` |
| `GET /kafka/error` | ADMIN | `kafka.user.error` → `user_queue` |
| `GET /health/postgres` | ADMIN | `health.postgres` → `user_queue` |
| `GET /health/redis` | Công khai | `health.redis` → `third_queue` |
| `GET /redis` | ADMIN | `redis.get` → `third_queue` |

## Lỗi và rủi ro

### 00-1. UI gọi các route gateway không có, và không có kiểm tra tự động nào phát hiện

**Mức:** Trung bình · **Bằng chứng:** Đã chạy

Ba màn hình lỗi 404 (xem file 04 và 12) trong khi cả 5 repo đều qua typecheck và unit test.

- **Vị trí:** [`ui/lib/services/parent.service.ts:44`](<../../../ui/lib/services/parent.service.ts#L44>), [`ui/lib/services/user.service.ts:118`](<../../../ui/lib/services/user.service.ts#L118>), [`ui/components/grades/grades-page.tsx:494`](<../../../ui/components/grades/grades-page.tsx#L494>)
- **Cách sửa:** Thêm contract test: so danh sách route UI gọi với controller gateway, và RPC pattern gateway gửi với handler ở service.

### 00-2. Schema Zod ở gateway và service là hai bản chép tay, đã lệch nhau

**Mức:** Trung bình · **Bằng chứng:** Đã chạy

Trường mới bị cắt âm thầm hoặc bị từ chối 422: `gender` của phụ huynh, `classId` của học sinh, `phone` của user.

- **Vị trí:** [`gateway/src/packages/entities/admin/admin.schema.ts:76`](<../../src/packages/entities/admin/admin.schema.ts#L76>), [`gateway/src/packages/entities/student/student.schema.ts:80`](<../../src/packages/entities/student/student.schema.ts#L80>)
- **Cách sửa:** Tách schema thành package dùng chung, hoặc thêm test so khóa giữa hai bản.

### 00-3. Lệch schema giữa các repo dùng chung một DB

**Mức:** Thấp · **Bằng chứng:** Đọc code

`tutor` coi `users.email` là bắt buộc còn `user` cho phép null (hậu quả ở file 07). Enum trạng thái bài tập ở `third` cũng thiếu `ASSIGNED`.

- **Vị trí:** [`tutor/prisma/schema.prisma:162`](<../../../tutor/prisma/schema.prisma#L162>), [`user/prisma/schema.prisma:34`](<../../../user/prisma/schema.prisma#L34>)
- **Cách sửa:** Chọn một nơi sở hữu schema và sinh các bản còn lại từ đó.

### 00-4. Chặn đọc Redis ở HTTP hẹp hơn chính sách khóa nhạy cảm

**Mức:** Thấp · **Bằng chứng:** Đọc code

`GET /redis` dùng danh sách chặn riêng, thiếu `revoked-`, `current-password-attempts:`, `forgot-password-rate:`, `login-fail:`. Với các khóa này `RmqProducer` tự ký message nên `third` chấp nhận: ADMIN đọc được bộ đếm khóa tài khoản và dấu thu hồi phiên nếu biết tên khóa. Bản `redis-keys.policy.ts` ở gateway cũng thiếu một số họ khóa mà `third` đã có.

- **Vị trí:** [`gateway/src/features/redis/redis.controller.ts`](<../../src/features/redis/redis.controller.ts>), [`gateway/src/features/rabbitmq/redis-keys.policy.ts`](<../../src/features/rabbitmq/redis-keys.policy.ts>)
- **Cách sửa:** Controller dùng `isSensitiveRedisKey` từ file chính sách; đồng bộ file đó với bản của `third`, thêm test so hai danh sách.

### 00-5. `user` và `tutor` nhận message ở chế độ tự ack

**Mức:** Trung bình · **Bằng chứng:** Đọc code

Không đặt `noAck: false` (Nest mặc định tự ack), nên `prefetchCount` không giới hạn được gì, message đang xử lý mất khi service dừng, và không có DLQ. `third` đã xử lý cả hai.

- **Vị trí:** [`user/src/main.ts`](<../../../user/src/main.ts>), [`tutor/src/main.ts`](<../../../tutor/src/main.ts>)
- **Cách sửa:** Làm theo `third`: `noAck: false`, interceptor ack, khai báo DLQ.

### 00-6. `tutor` không chặn tài khoản `guest` mặc định ở production

**Mức:** Thấp · **Bằng chứng:** Đọc code

Thiếu cấu hình broker thì `tutor` dùng `amqp://guest:guest@localhost:5672`; gateway và `user` từ chối khởi động trong trường hợp này.

- **Vị trí:** [`tutor/src/main.ts`](<../../../tutor/src/main.ts>), [`tutor/src/features/rabbitmq/rmq.constants.ts`](<../../../tutor/src/features/rabbitmq/rmq.constants.ts>)
- **Cách sửa:** Ném lỗi khi `NODE_ENV=production` mà không có URL.

## Phần đang tốt

- Danh tính trong RPC được ký HMAC và chống phát lại qua Redis.
- JWT kiểm phiên trong Redis và từ chối khi Redis lỗi (fail-closed).
- Trừ `auth.facebookLogin` (route đã comment), mọi pattern gateway gửi đều có handler.

## Việc cần kiểm thêm

- ACL theo queue trên broker và policy cho DLQ phải cấu hình ngoài repo.
