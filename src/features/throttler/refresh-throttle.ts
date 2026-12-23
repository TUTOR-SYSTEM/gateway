import type { ExecutionContext } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { Request } from 'express';
import { readRefreshSessionId } from '@packages/helpers/refresh-cookie.helper';

/** Refreshes per session per minute. */
export const REFRESH_LIMIT_PER_SESSION = 10;
/** Refreshes per IP per minute: bounds forged session ids, still wide enough for a class on one NAT. */
export const REFRESH_LIMIT_PER_IP = 300;
const MINUTE_MS = 60_000;

/**
 * Every page load calls `/auth/refresh`, and a class shares one NAT IP, so the tight limit is counted
 * per session. All three buckets are named: one left out would keep its anonymous per-IP default.
 */
export const ThrottleRefresh = () =>
  Throttle({
    short: {
      ttl: MINUTE_MS,
      limit: (context: ExecutionContext) =>
        readRefreshSessionId(context.switchToHttp().getRequest<Request>())
          ? REFRESH_LIMIT_PER_SESSION
          : REFRESH_LIMIT_PER_IP,
      getTracker: (req) => {
        const sid = readRefreshSessionId(req as Request);
        return sid ? `refresh-session:${sid}` : `refresh-ip:${(req as Request).ip}`;
      },
    },
    medium: { ttl: MINUTE_MS, limit: REFRESH_LIMIT_PER_IP },
    long: { ttl: MINUTE_MS, limit: REFRESH_LIMIT_PER_IP },
  });
