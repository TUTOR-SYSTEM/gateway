import { UnprocessableEntityException } from '@nestjs/common';
import { MAX_EXERCISE_FILES, submitExerciseSchema } from '@packages/entities/exercise';
import { ZodValidationPipe } from '@packages/pipes';

const file = (over: Record<string, unknown> = {}) => ({
  name: 'Bài làm.pdf',
  url: 'https://files.example.com/uploads/a1b2.pdf',
  key: 'uploads/a1b2.pdf',
  ...over,
});

describe('exercise file entries', () => {
  const pipe = new ZodValidationPipe(submitExerciseSchema);

  it('accepts an uploaded file under uploads/ or submissions/', () => {
    expect(() => pipe.transform({ exerciseUrls: [file()] })).not.toThrow();
    expect(() =>
      pipe.transform({ exerciseUrls: [file({ key: 'submissions/x/y.png' })] }),
    ).not.toThrow();
  });

  it.each(['javascript:alert(1)', 'data:text/html,<b>x</b>', 'not a url'])(
    'rejects url %s',
    (url) => {
      expect(() => pipe.transform({ exerciseUrls: [file({ url })] })).toThrow(
        UnprocessableEntityException,
      );
    },
  );

  it.each(['secret/x.pdf', 'uploads/../secret.pdf', 'uploads\\x.pdf', ''])(
    'rejects key %p',
    (key) => {
      expect(() => pipe.transform({ exerciseUrls: [file({ key })] })).toThrow(
        UnprocessableEntityException,
      );
    },
  );

  it('caps the number of files', () => {
    const files = Array.from({ length: MAX_EXERCISE_FILES + 1 }, () => file());
    expect(() => pipe.transform({ exerciseUrls: files })).toThrow(UnprocessableEntityException);
  });
});
