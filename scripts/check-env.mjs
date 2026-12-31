#!/usr/bin/env node
/**
 * Kiểm tra biến môi trường trước khi chạy `docker compose ... up` (gateway).
 *
 * Cách dùng:
 *   node scripts/check-env.mjs                      # kiểm tra ./docker.env của gateway
 *   node scripts/check-env.mjs docker.env   (dùng tham số vị trí: Node tự bắt cờ --env-file)
 *
 * Nội dung kiểm tra:
 *   - Nội suy của compose: REDIS_PASSWORD, POSTGRES_PASSWORD, RABBITMQ_USER/PASSWORD
 *   - main.ts: các khoá RPC_KEY_* (>= 32 ký tự); JWT_ACCESS_SECRET, JWT_REFRESH_SECRET (khác nhau)
 *   - Chỉ cảnh báo: CORS_ORIGINS, OAuth Google/Facebook, placeholder trong production
 *
 * Không bao giờ in giá trị secret — chỉ in tên biến. Biến shell được ưu tiên hơn file.
 */
import { existsSync, readFileSync } from 'node:fs';
import { resolve, relative } from 'node:path';

const MIN_SECRET_LENGTH = 32;
const DEFAULT_ENV_FILE = 'docker.env';
const PLACEHOLDER_PATTERN = /change[_-]?me|<[^>]+>|example\.com|your[-_]?/i;

const REQUIRED = [
  ['REDIS_PASSWORD', 'compose dựng REDIS_URL từ biến này và Redis yêu cầu mật khẩu'],
  ['POSTGRES_PASSWORD', 'compose nội suy biến này cho Postgres và DATABASE_URL'],
  ['RABBITMQ_USER', 'compose nội suy biến này; broker đăng nhập bằng credential này'],
  ['RABBITMQ_PASSWORD', 'compose nội suy biến này cho broker và mọi service'],
  ['JWT_ACCESS_SECRET', 'jwt-sign.config ném lỗi khi khởi động nếu thiếu (hoặc đặt JWT_SECRET)'],
  ['JWT_REFRESH_SECRET', 'jwt-sign.config ném lỗi khi khởi động nếu thiếu'],
];

function parseArgs(argv) {
  let file = DEFAULT_ENV_FILE;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      return { help: true, file };
    }
    if (arg === '--env-file' || arg === '--file' || arg === '-f') {
      const value = argv[++i];
      if (!value) throw new Error(`${arg} cần một đường dẫn`);
      file = value;
      continue;
    }
    if (arg.startsWith('-')) throw new Error(`Tùy chọn không hợp lệ: ${arg}`);
    file = arg;
  }
  return { help: false, file };
}

/**
 * Parser dotenv tối giản: `KEY=value`, `export` tùy chọn, giá trị có nháy, và comment `#`.
 * Cố ý không dùng dependency để preflight chạy được trước khi cài package.
 */
function parseEnvFile(text) {
  const values = new Map();
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const match = /^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(line);
    if (!match) continue;

    let value = match[2].trim();
    if (value.startsWith('"') || value.startsWith("'")) {
      const quote = value[0];
      const end = value.indexOf(quote, 1);
      value = end === -1 ? value.slice(1) : value.slice(1, end);
    } else {
      const comment = value.indexOf(' #');
      if (comment !== -1) value = value.slice(0, comment);
      value = value.trim();
    }
    values.set(match[1], value);
  }
  return values;
}

function buildReader(fileValues) {
  // Shell ưu tiên hơn file, giống nội suy của `docker compose --env-file`.
  const get = (key) => {
    const fromShell = process.env[key]?.trim();
    if (fromShell) return fromShell;
    return (fileValues.get(key) ?? '').trim();
  };
  const has = (key) => get(key).length > 0;
  return { get, has };
}

function isPositiveInteger(value) {
  return /^[1-9]\d*$/.test(value);
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    process.stdout.write(
      'Cách dùng: node scripts/check-env.mjs [--env-file <path>] [path]\n' +
        `File mặc định: ${DEFAULT_ENV_FILE}\n`,
    );
    return 0;
  }

  const filePath = resolve(process.cwd(), args.file);
  const relPath = relative(process.cwd(), filePath);
  const displayPath = relPath && !relPath.startsWith('..') ? relPath : filePath;

  let code = 0;
  if (!existsSync(filePath)) {
    process.stderr.write(
      `\n✖ Không tìm thấy file env: ${displayPath}\n` +
        '  Tạo file từ template rồi điền giá trị thật:\n' +
        '    cp .env.example docker.env\n',
    );
    code = 1;
  } else {
    code = checkGateway(filePath, displayPath);
  }

  return code;
}

function checkGateway(filePath, displayPath) {
  const { get, has } = buildReader(parseEnvFile(readFileSync(filePath, 'utf8')));
  const errors = [];
  const warnings = [];
  const error = (key, message) => errors.push(`${key}: ${message}`);
  const warn = (key, message) => warnings.push(`${key}: ${message}`);

  for (const [key, why] of REQUIRED) {
    if (!has(key)) error(key, `đang thiếu (${why})`);
  }

  // S-04: one key per service pair; RPC_ACTOR_SECRET only fills in for a pair whose key is unset.
  for (const key of ['RPC_KEY_GATEWAY_USER', 'RPC_KEY_GATEWAY_TUTOR', 'RPC_KEY_THIRD_GATEWAY', 'RPC_ACTOR_SECRET']) {
    const value = get(key);
    if (value && value.length < MIN_SECRET_LENGTH) {
      error(key, `quá ngắn (${value.length} ký tự, cần >= ${MIN_SECRET_LENGTH})`);
    } else if (!value && key !== 'RPC_ACTOR_SECRET' && !get('RPC_ACTOR_SECRET')) {
      error(key, 'đang thiếu (main.ts từ chối khởi động nếu không có khoá RPC)');
    }
  }
  const access = get('JWT_ACCESS_SECRET') || get('JWT_SECRET');
  const refresh = get('JWT_REFRESH_SECRET');
  if (access && refresh && access === refresh) {
    error('JWT_REFRESH_SECRET', 'không được trùng JWT_ACCESS_SECRET');
  }
  for (const [key, value] of [['JWT_ACCESS_SECRET', access], ['JWT_REFRESH_SECRET', refresh]]) {
    if (value && value.length < MIN_SECRET_LENGTH) {
      warn(key, `ngắn hơn ${MIN_SECRET_LENGTH} ký tự — nên dùng secret dài hơn`);
    }
  }

  for (const key of ['POSTGRES_PORT', 'REDIS_PORT', 'RABBITMQ_PORT', 'TRUST_PROXY_HOPS']) {
    const value = get(key);
    if (value && !(key === 'TRUST_PROXY_HOPS' ? /^\d+$/.test(value) : isPositiveInteger(value))) {
      error(key, 'phải là số nguyên');
    }
  }

  const failOpen = get('SESSION_CHECK_FAIL_OPEN');
  if (failOpen && failOpen !== 'true' && failOpen !== 'false') {
    warn('SESSION_CHECK_FAIL_OPEN', 'nên là "true" hoặc "false"');
  }

  // Compose của gateway cố định NODE_ENV=production, nên luôn soi placeholder.
  for (const [key] of [...REQUIRED, ['JWT_SECRET']]) {
    const value = get(key);
    if (value && PLACEHOLDER_PATTERN.test(value)) {
      error(key, 'vẫn là giá trị mẫu (placeholder); gateway chạy NODE_ENV=production');
    }
  }

  if (!has('CORS_ORIGINS')) {
    warn('CORS_ORIGINS', 'chưa đặt — dùng mặc định production, kiểm tra có đúng domain UI không');
  }
  if (has('GOOGLE_CLIENT_ID') !== has('GOOGLE_CLIENT_SECRET')) {
    warn('GOOGLE_CLIENT_ID/GOOGLE_CLIENT_SECRET', 'chỉ có một trong hai — đăng nhập Google sẽ lỗi');
  }
  if (has('FACEBOOK_APP_ID') !== has('FACEBOOK_APP_SECRET')) {
    warn('FACEBOOK_APP_ID/FACEBOOK_APP_SECRET', 'chỉ có một trong hai — đăng nhập Facebook sẽ lỗi');
  }

  if (errors.length > 0) {
    process.stderr.write(`\n✖ Kiểm tra env thất bại cho ${displayPath}\n`);
    for (const message of errors) process.stderr.write(`  ✖ ${message}\n`);
    if (warnings.length > 0) {
      process.stderr.write('\nCảnh báo:\n');
      for (const message of warnings) process.stderr.write(`  ⚠ ${message}\n`);
    }
    process.stderr.write(
      `\n${errors.length} lỗi. Sửa ${displayPath} trước khi chạy docker compose.\n`,
    );
    return 1;
  }

  process.stdout.write(`\n✔ Kiểm tra env hợp lệ cho ${displayPath}\n`);
  for (const message of warnings) process.stdout.write(`  ⚠ ${message}\n`);
  return 0;
}

try {
  process.exitCode = main();
} catch (err) {
  process.stderr.write(`✖ Kiểm tra env bị lỗi: ${err instanceof Error ? err.message : err}\n`);
  process.exitCode = 1;
}
