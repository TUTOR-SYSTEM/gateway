import z from 'zod';

/** Mã module/bài (ví dụ "lb1-2", "c5a") — chỉ cho phép ký tự an toàn. */
const idSchema = z.string().regex(/^[\w.-]{1,64}$/, { message: 'Mã module không hợp lệ' });
const numericKey = z.string().regex(/^\d{1,4}$/, { message: 'Chỉ số câu hỏi không hợp lệ' });
const smallInt = (max: number) => z.number().int().min(0).max(max);
const MAX_MODULES = 200;
const MAX_ITEMS = 200;

/** Map keyed by module id; S11 caps the module count of every map, not just `labs`. */
const moduleMap = <V extends z.ZodType>(value: V) =>
  z.record(idSchema, value).refine((o) => Object.keys(o).length <= MAX_MODULES, {
    message: 'Quá nhiều module',
  });

/** Map keyed by question index inside a module (S11). */
const itemMap = <V extends z.ZodType>(value: V) =>
  z.record(numericKey, value).refine((o) => Object.keys(o).length <= MAX_ITEMS, {
    message: 'Quá nhiều câu hỏi',
  });

export const courseProgressSnapshotSchema = z.object({
  labs: moduleMap(z.array(z.boolean()).max(MAX_ITEMS)),
  quiz: moduleMap(itemMap(smallInt(50))),
  debugs: moduleMap(z.boolean()),
  hist: z
    .array(
      z.object({
        l: idSchema,
        s: smallInt(50),
        n: z.number().int().min(1).max(50),
        t: z.number().int().min(0).max(8.64e15),
      }),
    )
    .max(500),
  wrong: moduleMap(itemMap(smallInt(1_000_000))),
  flag: moduleMap(itemMap(z.boolean())),
  /** debugId → lessonId (module) chứa bài debug đó. */
  debugModule: moduleMap(idSchema),
});

export type CourseProgressSnapshot = z.infer<typeof courseProgressSnapshotSchema>;
