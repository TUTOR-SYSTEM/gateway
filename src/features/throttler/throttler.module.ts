import { ExecutionContext, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { AppThrottlerGuard } from './throttler.guard';

/**
 * Authenticated requests are counted per user (see AppThrottlerGuard.getTracker), and one page
 * load fires several API calls at once, so they get a wider bucket than anonymous (per-IP) ones.
 * `req.user` is set by JwtAuthGuard, which runs before this guard. A route's own @Throttle still
 * overrides the bucket it names.
 */
export const perUserOrIp =
  (anonymous: number, authenticated: number) =>
  (context: ExecutionContext): number =>
    context.switchToHttp().getRequest<{ user?: unknown }>().user ? authenticated : anonymous;

@Module({
  imports: [
    ThrottlerModule.forRoot([
      { name: 'short', ttl: 1000, limit: perUserOrIp(3, 10) }, // IP 3/giây, user 10/giây
      { name: 'medium', ttl: 10000, limit: perUserOrIp(20, 60) }, // IP 20/10 giây, user 60/10 giây
      { name: 'long', ttl: 60000, limit: perUserOrIp(100, 300) }, // IP 100/phút, user 300/phút
    ]),
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: AppThrottlerGuard,
    },
  ],
})
export class ThrottleModule {}
