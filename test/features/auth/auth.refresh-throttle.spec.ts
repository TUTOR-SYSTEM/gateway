import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AuthController } from 'src/features/auth/auth.controller';
import { RmqProducer } from 'src/features/rabbitmq/rmq.producer';
import { REFRESH_LIMIT_PER_IP } from 'src/features/throttler/refresh-throttle';
import { ThrottleModule } from 'src/features/throttler/throttler.module';

const cookieOf = (sid: string) =>
  `refresh_token=h.${Buffer.from(JSON.stringify({ sid })).toString('base64url')}.s`;

describe('POST /auth/refresh rate limit', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      imports: [ThrottleModule],
      controllers: [AuthController],
      providers: [
        {
          provide: RmqProducer,
          useValue: { send: jest.fn().mockResolvedValue({ accessToken: 'a', refreshToken: 'r' }) },
        },
        {
          provide: ConfigService,
          useValue: { get: (key: string) => (key.includes('SECRET') ? 'secret' : undefined) },
        },
      ],
    }).compile();
    app = module.createNestApplication();
    await app.init();
  });

  afterEach(() => app.close());

  const refresh = async (cookie?: string) => {
    const call = request(app.getHttpServer()).post('/auth/refresh');
    return (await (cookie ? call.set('Cookie', cookie) : call)).status;
  };

  it('lets a whole class behind one IP refresh at the same time', async () => {
    for (let i = 0; i < 40; i++) expect(await refresh(cookieOf(`sid-${i}`))).toBe(200);
  });

  it('still limits one session to 10 refreshes per minute', async () => {
    for (let i = 0; i < 10; i++) expect(await refresh(cookieOf('same'))).toBe(200);
    expect(await refresh(cookieOf('same'))).toBe(429);
    expect(await refresh(cookieOf('other'))).toBe(200);
  });

  it('answers visitors without a cookie with 401, not 429', async () => {
    for (let i = 0; i < 12; i++) expect(await refresh()).toBe(401);
  });

  it('caps one IP that keeps changing the session id', async () => {
    for (let i = 0; i < REFRESH_LIMIT_PER_IP; i++) await refresh(cookieOf(`forged-${i}`));
    expect(await refresh(cookieOf('one-more'))).toBe(429);
  });
});
