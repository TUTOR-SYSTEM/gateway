import { BadRequestException } from '@nestjs/common';
import { scopeExerciseCreate } from 'src/features/exercise/exercise.controller';
import type { CreateExerciseDto } from '@packages/entities/exercise';

const TUTOR = '11111111-1111-4111-8111-111111111111';
const STUDENT = '22222222-2222-4222-8222-222222222222';
const OTHER = '33333333-3333-4333-8333-333333333333';

const dto = (over: Partial<CreateExerciseDto> = {}): CreateExerciseDto =>
  ({ tutorId: TUTOR, studentId: OTHER, ...over }) as CreateExerciseDto;

describe('scopeExerciseCreate', () => {
  it('pins studentId to the student and drops status', () => {
    const data = scopeExerciseCreate(dto({ status: 'GRADED' }), { id: STUDENT, role: 'STUDENT' });
    expect(data.studentId).toBe(STUDENT);
    expect(data).not.toHaveProperty('status');
    expect(data.tutorId).toBe(TUTOR);
  });

  it('rejects a student naming themselves as tutor', () => {
    expect(() =>
      scopeExerciseCreate(dto({ tutorId: STUDENT }), { id: STUDENT, role: 'STUDENT' }),
    ).toThrow(BadRequestException);
  });

  it('pins tutorId to the tutor', () => {
    const data = scopeExerciseCreate(dto({ tutorId: OTHER, studentId: STUDENT }), {
      id: TUTOR,
      role: 'TUTOR',
    });
    expect(data.tutorId).toBe(TUTOR);
    expect(data.studentId).toBe(STUDENT);
  });

  it('keeps an admin payload as sent', () => {
    const input = dto({ status: 'GRADED' });
    expect(scopeExerciseCreate(input, { id: OTHER, role: 'ADMIN' })).toEqual(input);
  });

  it('rejects the same user as tutor and student', () => {
    expect(() =>
      scopeExerciseCreate(dto({ tutorId: OTHER, studentId: OTHER }), { id: TUTOR, role: 'ADMIN' }),
    ).toThrow(BadRequestException);
  });
});
