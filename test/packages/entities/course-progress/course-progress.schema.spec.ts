import { courseProgressSnapshotSchema } from '@packages/entities/course-progress/course-progress.schema';

const base = {
  labs: {},
  quiz: {},
  debugs: {},
  hist: [],
  wrong: {},
  flag: {},
  debugModule: {},
};

const manyKeys = (count: number, value: unknown = 1) =>
  Object.fromEntries(Array.from({ length: count }, (_, i) => [`k${i}`, value]));

describe('courseProgressSnapshotSchema (S11)', () => {
  it('accepts a snapshot within the limits', () => {
    const result = courseProgressSnapshotSchema.safeParse({
      ...base,
      quiz: { 'lb1-1': { '0': 3, '1': 4 } },
      flag: { 'lb1-1': { '0': true } },
    });
    expect(result.success).toBe(true);
  });

  it('caps the number of questions inside one module for quiz, wrong and flag', () => {
    const question = Object.fromEntries(Array.from({ length: 201 }, (_, i) => [String(i), 1]));
    expect(
      courseProgressSnapshotSchema.safeParse({ ...base, quiz: { 'lb1-1': question } }).success,
    ).toBe(false);
    expect(
      courseProgressSnapshotSchema.safeParse({ ...base, wrong: { 'lb1-1': question } }).success,
    ).toBe(false);
    const flags = Object.fromEntries(Array.from({ length: 201 }, (_, i) => [String(i), true]));
    expect(
      courseProgressSnapshotSchema.safeParse({ ...base, flag: { 'lb1-1': flags } }).success,
    ).toBe(false);
  });

  it('caps the module count for quiz, debugs, flag, wrong and debugModule', () => {
    expect(
      courseProgressSnapshotSchema.safeParse({ ...base, quiz: manyKeys(201, {}) }).success,
    ).toBe(false);
    expect(
      courseProgressSnapshotSchema.safeParse({ ...base, debugs: manyKeys(201, true) }).success,
    ).toBe(false);
    expect(
      courseProgressSnapshotSchema.safeParse({ ...base, debugModule: manyKeys(201, 'lb1-1') })
        .success,
    ).toBe(false);
    expect(
      courseProgressSnapshotSchema.safeParse({ ...base, wrong: manyKeys(201, {}) }).success,
    ).toBe(false);
    expect(
      courseProgressSnapshotSchema.safeParse({ ...base, flag: manyKeys(201, {}) }).success,
    ).toBe(false);
  });
});
