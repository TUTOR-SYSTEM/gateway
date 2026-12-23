# Công cụ nội bộ

[← Mục lục](../spec-index.md) · Service: `third, tutor` · Yêu cầu: — trong [SPEC.md](../SPEC.md) · Review code: [23](feature.md)

## Mục tiêu

Các phần phục vụ đội phát triển, không phải chức năng cho người dùng cuối.

## Màn hình

`/api-gaps` và `/flow-request`, chỉ ADMIN.

## API

| Method | Đường dẫn | Quyền ở gateway | RPC |
|---|---|---|---|
| GET | `/api-routes/catalog` | ADMIN | — |
| GET | `/api-routes/results` | ADMIN | — |
| PUT | `/api-routes/results/:id` | ADMIN | — |
| GET | `/redis` | ADMIN | `redis.get` |
| GET | `/course-progress/results` | Đã đăng nhập | `courseProgress.getResults` |
| PUT | `/course-progress/sync` | Đã đăng nhập | `courseProgress.sync` |

`/kafka/*` và `/health/postgres` chỉ dành cho ADMIN. `/health/redis` là công khai.

Hai route `/api/jev/classify` và `/api/jev/triage` chạy trong `ui`, chỉ nhận ADMIN và TUTOR, mỗi yêu cầu tối đa 4000 ký tự.

## Quy tắc

1. Ở production, route gỡ lỗi trả 404 trừ khi đặt `ENABLE_DEBUG_ROUTES=true`; Jev trả 404 trừ khi đặt `JEV_ENABLED=1`.
2. `GET /redis` không đọc được khóa nhạy cảm như phiên và mã xác minh.
3. Swagger tắt ở production trừ khi bật rõ ràng.
4. `course-progress` lưu tiến độ của khóa học ngoài UI này. Cần chốt giữ hay bỏ.

## Tiêu chí nghiệm thu

| # | Khi | Thì | Hiện trạng |
|---|---|---|---|
| 1 | Gọi route gỡ lỗi ở production, không có cờ bật | Nhận 404 | Đạt |
| 2 | Chạy file compose production với cấu hình mặc định | Swagger tắt | Lỗi (V-22) |
