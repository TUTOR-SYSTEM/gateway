import type { ExecutionContext } from '@nestjs/common';
import { perUserOrIp } from 'src/features/throttler/throttler.module';

const ctx = (user?: unknown) =>
  ({ switchToHttp: () => ({ getRequest: () => ({ user }) }) }) as unknown as ExecutionContext;

describe('perUserOrIp', () => {
  const limit = perUserOrIp(3, 10);

  it('uses the anonymous limit when no user is on the request', () => {
    expect(limit(ctx())).toBe(3);
  });

  it('uses the authenticated limit when the JWT guard set a user', () => {
    expect(limit(ctx({ id: 'u-1' }))).toBe(10);
  });
});
