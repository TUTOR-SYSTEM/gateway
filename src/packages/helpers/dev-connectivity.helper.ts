import * as net from 'net';
import * as tls from 'tls';
import { Logger } from '@nestjs/common';
import { resolveRabbitMqUrl } from '../../features/rabbitmq/rmq-url';

const logger = new Logger('DevConnectivity');
const PROBE_TIMEOUT_MS = 4000;

type ProbeResult = { ok: boolean; detail: string };

function pick(...keys: string[]): string | undefined {
  for (const key of keys) {
    const value = process.env[key]?.trim();
    if (value) return value;
  }
  return undefined;
}

/** Same resolution as drizzle.config.ts (DATABASE_URL or POSTGRES_*). */
export function resolvePostgresUrl(): string {
  const direct = pick('DATABASE_URL');
  if (direct) return direct;
  const url = new URL(
    `postgres://${pick('POSTGRES_HOST') ?? 'localhost'}:${pick('POSTGRES_PORT') ?? '5432'}/${
      pick('POSTGRES_DB') ?? 'backends_db'
    }`,
  );
  url.username = pick('POSTGRES_USER') ?? 'postgres';
  url.password = pick('POSTGRES_PASSWORD') ?? 'postgres';
  return url.toString();
}

/** REDIS_URL, or built from REDIS_HOST / REDIS_PORT / REDIS_PASSWORD. */
export function resolveRedisUrl(): string {
  const direct = pick('REDIS_URL');
  if (direct) return direct;
  const password = pick('REDIS_PASSWORD');
  const auth = password ? `:${encodeURIComponent(password)}@` : '';
  return `redis://${auth}${pick('REDIS_HOST') ?? 'localhost'}:${pick('REDIS_PORT') ?? '6379'}`;
}

/** Minimal shape of the `pg` client used here (no @types/pg in this repo). */
type PgClient = {
  connect(): Promise<void>;
  query(sql: string): Promise<{ rows: Array<{ db: string; usr: string }> }>;
  end(): Promise<void>;
};

async function probePostgres(url: string): Promise<ProbeResult> {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { Client } = require('pg') as { Client: new (opts: object) => PgClient };
  const client = new Client({
    connectionString: url,
    connectionTimeoutMillis: PROBE_TIMEOUT_MS,
  });
  try {
    await client.connect();
    const res = await client.query('select current_database() as db, current_user as usr');
    return { ok: true, detail: `db=${res.rows[0].db} user=${res.rows[0].usr}` };
  } finally {
    await client.end().catch(() => undefined);
  }
}

/** Minimal RESP client: [AUTH] + PING, so no redis dependency is needed in the gateway. */
function probeRedis(rawUrl: string): Promise<ProbeResult> {
  const url = new URL(rawUrl);
  const secure = url.protocol === 'rediss:';
  const port = Number(url.port || 6379);
  const cmd = (...args: string[]) =>
    `*${args.length}\r\n${args.map((a) => `$${Buffer.byteLength(a)}\r\n${a}\r\n`).join('')}`;
  const password = decodeURIComponent(url.password);
  const username = decodeURIComponent(url.username);
  const payload =
    (password ? (username ? cmd('AUTH', username, password) : cmd('AUTH', password)) : '') +
    cmd('PING');
  const expected = password ? 2 : 1;

  return new Promise((resolve, reject) => {
    const socket = secure
      ? tls.connect({ host: url.hostname, port, servername: url.hostname })
      : net.connect({ host: url.hostname, port });
    let buf = '';
    const done = (fn: () => void) => {
      socket.destroy();
      fn();
    };
    socket.setTimeout(PROBE_TIMEOUT_MS, () =>
      done(() => reject(new Error(`timeout after ${PROBE_TIMEOUT_MS}ms`))),
    );
    socket.on('error', (err) => done(() => reject(err)));
    socket.on('connect', () => socket.write(payload));
    socket.on('secureConnect', () => socket.write(payload));
    socket.on('data', (chunk) => {
      buf += chunk.toString();
      const lines = buf.split('\r\n').filter(Boolean);
      if (lines.some((l) => l.startsWith('-'))) {
        return done(() => reject(new Error(lines.find((l) => l.startsWith('-')))));
      }
      if (lines.length >= expected) {
        done(() => resolve({ ok: true, detail: lines[lines.length - 1] }));
      }
    });
  });
}

async function probeRabbitMq(url: string): Promise<ProbeResult> {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const amqp = require('amqplib') as {
    connect(url: string): Promise<{ close(): Promise<void> }>;
  };
  const conn = await Promise.race([
    amqp.connect(url),
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error(`timeout after ${PROBE_TIMEOUT_MS}ms`)), PROBE_TIMEOUT_MS),
    ),
  ]);
  await conn.close().catch(() => undefined);
  return { ok: true, detail: 'amqp handshake ok' };
}

async function run(
  name: string,
  url: string | undefined,
  probe: (u: string) => Promise<ProbeResult>,
) {
  if (!url) {
    logger.warn(`[${name}] not configured (no URL and no host env set)`);
    return;
  }
  // Dev only: the full URL (credentials included) is logged on purpose so it can be verified.
  logger.log(`[${name}] url=${url}`);
  const start = Date.now();
  try {
    const result = await probe(url);
    logger.log(`[${name}] OK (${Date.now() - start}ms) ${result.detail}`);
  } catch (err) {
    const e = err as Error & { code?: string };
    logger.error(`[${name}] FAILED (${Date.now() - start}ms) ${e.code ?? ''} ${e.message}`);
  }
}

/**
 * Development-only startup probe. Gateway opens no DB/Redis connection itself, but it needs the
 * infra the other services use, so this checks Postgres, Redis and RabbitMQ are reachable with the
 * env this process loaded. Never throws, never blocks boot; skipped when NODE_ENV=production.
 */
export async function logDevConnectivity(): Promise<void> {
  if (process.env.NODE_ENV === 'production') return;
  await Promise.all([
    run('postgres', resolvePostgresUrl(), probePostgres),
    run('redis', resolveRedisUrl(), probeRedis),
    run('rabbitmq', resolveRabbitMqUrl(), probeRabbitMq),
  ]);
}
