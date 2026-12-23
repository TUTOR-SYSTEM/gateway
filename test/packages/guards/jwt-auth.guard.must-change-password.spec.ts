import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { JwtAuthGuard } from 'src/packages/guards/jwt-auth.guard';
import { ALLOW_WHILE_MUST_CHANGE_PASSWORD_KEY } from 'src/packages/decorators';
import type { RmqProducer } from 'src/features/rabbitmq/rmq.producer';
import { AuthController } from 'src/features/auth/auth.controller';
import { UserController } from 'src/features/user/user.controller';

const payload = { sub: 'u1', email: 'a@b.c', typ: 'access', role: 'STUDENT', sid: 's1' };

function context(handler: object): ExecutionContext {
  return {
    getHandler: () => handler,
    getClass: () => class {},
    switchToHttp: () => ({ getRequest: () => ({ headers: { authorization: 'Bearer t' } }) }),
  } as unknown as ExecutionContext;
}

function guardFor(decoded: object): JwtAuthGuard {
  return new JwtAuthGuard(
    { verify: () => decoded } as unknown as JwtService,
    { get: () => 'secret' } as unknown as ConfigService,
    new Reflector(),
    { send: jest.fn().mockResolvedValue(true) } as unknown as RmqProducer,
  );
}

describe('JwtAuthGuard: temporary password', () => {
  const temporary = guardFor({ ...payload, mustChangePassword: true });
  const handlerOf = (target: object, name: string) => (target as Record<string, object>)[name];

  it('refuses an ordinary route', async () => {
    await expect(temporary.canActivate(context(() => undefined))).rejects.toBeInstanceOf(
      ForbiddenException,
    );
  });

  it('lets change-password and logout through', async () => {
    for (const handler of [
      handlerOf(UserController.prototype, 'changePasswordController'),
      handlerOf(AuthController.prototype, 'logout'),
    ]) {
      expect(Reflect.getMetadata(ALLOW_WHILE_MUST_CHANGE_PASSWORD_KEY, handler)).toBe(true);
      await expect(temporary.canActivate(context(handler))).resolves.toBe(true);
    }
  });

  it('does not affect a token without the claim', async () => {
    await expect(guardFor(payload).canActivate(context(() => undefined))).resolves.toBe(true);
  });
});
