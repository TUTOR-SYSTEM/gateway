# Flow review: curriculum, chapter, lesson

## Flow review: curriculum

- Luồng: UI (`ui/lib/services/curriculum.service.ts`, `ui/types/curriculum.types.ts`, `curriculum-form-dialog.tsx`) → gateway (`gateway/src/features/curriculum/curriculum.controller.ts`, `packages/entities/curriculum/curriculum.schema.ts`) → RMQ `curriculum.*` → `tutor/src/features/curriculum/{curriculum.rpc.controller,curriculum.service}.ts`.
- Phương pháp: sub agent `flow-review-curriculum`, **chỉ đọc, chưa chạy test**. Ngày 2026-10-17.
- Verdict: **OK** (0 Critical, 0 Major, 3 Minor). Tổng hợp chung: [bug.md của 00-nen-tang-rpc-bao-mat](../00-nen-tang-rpc-bao-mat/bug.md) mục 5.

### Bảng luồng
| UI | HTTP | RMQ | Khớp? |
|---|---|---|---|
| `generateCode` (service.ts:60; dialog:154) | GET /curriculum/generate-code | `curriculum.generateCode` → `{code}` | Có |
| `create` (service.ts:69; dialog:172) | POST /curriculum | `curriculum.create` | Có |
| `list` | GET /curriculum | `curriculum.getAll` | Có |
| `detail` | GET /curriculum/:id | `curriculum.getById` | Có |
| `update` | PUT /curriculum/:id | `curriculum.update` | Có |
| `delete` | DELETE /curriculum/:id | `curriculum.delete` | Khớp tên và kiểu trả về (`boolean`, UI khớp) |

6/6 pattern khớp. `generate-code` khai báo trước `:id` nên không bị nuốt.

### Critical
Không còn bug mở.

### Major
Không còn bug mở.

### Minor

| ID | Mức | Nội dung |
|---|---|---|
| — | Minor | `generate-code` trả mã chưa lưu nên có thể trùng khi hai request đồng thời (`curriculum.generate-code`, không có ràng buộc unique tại thời điểm sinh). |
| — | Minor | `grade` gateway chuyển sang Number, repo update đổi lại String (`curriculum.repository.ts:164`). Chưa kiểm tra lại `create` repo. |
| — | Minor | Tham số `_dto/_id/_user/_query` đặt tiền tố `_` dù đang dùng (`curriculum.controller.ts`, `curriculum.rpc.controller.ts`). |

### Sạch
Ghi bị giới hạn chủ curriculum, ADMIN được bypass; `update` rpc dùng `UpdateCurriculumDto`; `generate-code` trả `{ code }` đúng shape UI; `curriculum.getById` không tìm thấy → 404; đọc curriculum là catalog chung (quyết định thiết kế).

### Chưa xác minh
`tutor/test/features/curriculum/curriculum.service.spec.ts`; shape `boolean` của delete; `ResponseInterceptor`, `api-error.ts`.

## Flow review: chapter

- Luồng: UI (`ui/lib/services/chapter.service.ts`, `ui/types/chapter.types.ts`) → gateway (`gateway/src/features/chapter/chapter.controller.ts`, schema ở `packages/entities/curriculum/curriculum.schema.ts`) → RMQ `chapter.*` → `tutor/src/features/chapter/{chapter.rpc.controller,chapter.service}.ts`.
- Phương pháp: sub agent `flow-review-chapter`, **chỉ đọc, chưa chạy test**. Ngày 2026-10-17.
- Verdict: **OK** (0 Critical, 0 Major, 0 Minor). Tổng hợp chung: [bug.md của 00-nen-tang-rpc-bao-mat](../00-nen-tang-rpc-bao-mat/bug.md) mục 5.

### Bảng luồng
| UI | HTTP | RMQ | Khớp? |
|---|---|---|---|
| `create` (hook) hoặc axios trực tiếp (`create-chapter-dialog.tsx:37`) | POST /chapters/:curriculumId (ADMIN, TUTOR) | `chapter.create` | Có |
| `list` | GET /chapters?curriculumId&page&limit | `chapter.getAll` | Có |
| `detail` | GET /chapters/:id | `chapter.getById` | Có |
| `update` | PUT /chapters/:id | `chapter.update` | Có |
| `delete` | DELETE /chapters/:id | `chapter.delete` | Có |

`chapter` → `TUTOR_SERVICE` (`rmq.constants.ts:36`).

### Critical
Không còn bug mở.

### Major
Không còn bug mở.

### Minor

Không còn bug mở.

### Sạch
`userId` có trong create/update/delete; `updateChapterSchema` redeclare `order` không default; query dùng `z.coerce`; ghi bị giới hạn chủ curriculum qua `assertCurriculumOwner`; ADMIN được bypass; đọc chapter theo catalog chung (quyết định thiết kế); không dùng raw `ClientProxy`.

### Chưa xác minh
`chapter.module.ts` gateway; `ui/API_ENDPOINTS.md`.

## Flow review: lesson

- Luồng: UI (`ui/lib/services/lesson.service.ts`, `ui/types/lesson.types.ts`) → gateway (`gateway/src/features/lesson/lesson.controller.ts`, schema ở `packages/entities/curriculum/curriculum.schema.ts`) → RMQ `lesson.*` → `tutor/src/features/lesson/{lesson.rpc.controller,lesson.service}.ts`.
- Phương pháp: sub agent `flow-review-lesson`, **chỉ đọc, chưa chạy test**. Ngày 2026-10-17.
- Verdict: **OK** (0 Critical, 0 Major, 0 Minor). Tổng hợp chung: [bug.md của 00-nen-tang-rpc-bao-mat](../00-nen-tang-rpc-bao-mat/bug.md) mục 5.

### Bảng luồng
| UI | HTTP | RMQ | Khớp? |
|---|---|---|---|
| `create` (service.ts:77-93) | POST /curriculum/lessons?curriculumId&chapterId | `lesson.create` | Có |
| `list` | GET /curriculum/lessons | `lesson.getAll` | Có (`{lessons, pagination}`) |
| `detail` | GET /curriculum/lessons/:id | `lesson.getById` | Có |
| `update` | PUT /curriculum/lessons/:id | `lesson.update` | Có |
| `delete` | DELETE /curriculum/lessons/:id | `lesson.delete` | Có |

5 pattern khớp 1-1, không mồ côi. `lesson` → `TUTOR_SERVICE` (`rmq.constants.ts:37`).

### Critical
Không còn bug mở.

### Major
Không còn bug mở.

### Minor

Không còn bug mở.

### Sạch
`userId` từ `@CurrentUser()` trong create/update/delete và `assertCurriculumOwner` (ADMIN được bypass); `@Roles('ADMIN','TUTOR')` + `RolesGuard` trên route ghi; update từ chối body rỗng (400); `updateLessonSchema` không dính `.default()`; dùng `RmqProducer`; đọc lesson theo catalog chung (quyết định thiết kế).

### Chưa xác minh
`tutor/src/features/lesson/lesson.controller.ts` (HTTP) có route khác; `unwrapApiData`/`api-error.ts`.
