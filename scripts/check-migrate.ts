// Tìm nguyên nhân khi `drizzle-kit migrate` lỗi mà không in thông báo.
// Chạy từ thư mục gốc của project:  bun scripts/check-migrate.ts
// Các migration chưa áp dụng được chạy thử trong transaction rồi ROLLBACK.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import pg from "pg";

const HINTS: Record<string, string> = {
  ECONNREFUSED: "Postgres chưa chạy hoặc sai host/port. Xem `docker ps`, port có publish ra 127.0.0.1 không.",
  ENOTFOUND: "Không phân giải được host. Chạy từ VPS thì dùng 127.0.0.1 thay cho tên container.",
  EAI_AGAIN: "Không phân giải được host. Chạy từ VPS thì dùng 127.0.0.1 thay cho tên container.",
  ETIMEDOUT: "Không kết nối được tới host. Kiểm tra IP, port, firewall.",
  "28P01": "Sai user hoặc mật khẩu trong chuỗi kết nối.",
  "28000": "User không tồn tại hoặc không được phép kết nối.",
  "3D000": "Database chưa tồn tại. Tạo bằng: docker exec -it postgres createdb -U <user> <ten_db>",
  "42P07": "Bảng/index đã có sẵn. Có thể đã chạy `drizzle-kit push` hoặc DB dùng chung với service khác. Đừng xoá bảng vội.",
  "42710": "Type/constraint đã có sẵn. Nguyên nhân thường giống 42P07.",
  "42701": "Cột đã có sẵn. Nguyên nhân thường giống 42P07.",
  "42P01": "Bảng chưa tồn tại. Có thể thiếu migration trước đó hoặc trỏ nhầm database.",
  "42703": "Cột không tồn tại. Schema trong DB lệch so với migration.",
  "42704": "Type/extension/object chưa tồn tại.",
  "42501": "User thiếu quyền trên schema hoặc database.",
  "3F000": "Schema chưa tồn tại.",
  "23502": "Thêm NOT NULL nhưng dữ liệu cũ đang có NULL.",
  "23503": "Dữ liệu cũ vi phạm khoá ngoại.",
  "23505": "Dữ liệu cũ bị trùng, không tạo được UNIQUE.",
  "42804": "Sai kiểu dữ liệu. Đổi kiểu cột có thể cần USING.",
  "42601": "Sai cú pháp SQL trong file migration.",
  "55P03": "Bảng đang bị khoá bởi kết nối khác. Dừng app rồi thử lại.",
  "25001": "Câu này không chạy được trong transaction (ví dụ CREATE INDEX CONCURRENTLY).",
  "55P04": "Giá trị enum mới chưa dùng được trong cùng transaction. Tách thành 2 lần migrate.",
};

const ok = (s: string) => console.log(`[OK]   ${s}`);
const info = (s: string) => console.log(`[INFO] ${s}`);

function fail(step: string, e: any): never {
  const err = e?.cause ?? e?.errors?.[0] ?? e;
  console.error(`\n[LỖI]  ${step}`);
  if (err?.code) console.error(`  Mã lỗi    : ${err.code}`);
  console.error(`  Thông báo : ${err?.message || err}`);
  for (const k of ["detail", "hint", "schema", "table", "column", "constraint"])
    if (typeof err?.[k] === "string") console.error(`  ${k.padEnd(10)}: ${err[k]}`);
  if (HINTS[err?.code]) console.error(`  Gợi ý     : ${HINTS[err.code]}`);
  process.exit(1);
}

// 1. Đọc config
const configPath = resolve(process.argv[2] ?? "drizzle.config.ts");
if (!existsSync(configPath)) fail("Đọc config", new Error(`Không thấy ${configPath}`));
let config: any;
try {
  config = (await import(pathToFileURL(configPath).href)).default;
} catch (e) {
  fail("Đọc config", e);
}
const outDir = resolve(config.out ?? "drizzle");
const cred = config.dbCredentials ?? {};
const mTable = config.migrations?.table ?? "__drizzle_migrations";
const mSchema = config.migrations?.schema ?? "drizzle";
if (!cred.url && !cred.host)
  fail("Đọc config", new Error("dbCredentials không có url/host. Kiểm tra tên biến trong .env."));
ok(`Config: ${configPath}`);

// 2. Kết nối
let client: pg.Client;
try {
  client = new pg.Client({
    ...(cred.url
      ? { connectionString: cred.url }
      : { host: cred.host, port: cred.port, user: cred.user, password: cred.password, database: cred.database }),
    ...(cred.ssl !== undefined ? { ssl: cred.ssl } : {}),
    connectionTimeoutMillis: 8000,
  });
  info(`Đang kết nối ${client.user}@${client.host}:${client.port}/${client.database}`);
  await client.connect();
} catch (e) {
  fail("Kết nối database", e);
}
ok("Kết nối thành công");

// 3. Đọc danh sách migration (dạng có _journal.json và dạng thư mục mới)
type Migration = { name: string; sql: string; hash: string; when?: number };
const migrations: Migration[] = [];
try {
  if (!existsSync(outDir)) throw new Error(`Không thấy thư mục ${outDir}. Chạy drizzle-kit generate trước.`);
  const load = (name: string, file: string, when?: number) => {
    const sql = readFileSync(file, "utf8");
    migrations.push({ name, sql, when, hash: createHash("sha256").update(sql).digest("hex") });
  };
  const journal = join(outDir, "meta", "_journal.json");
  if (existsSync(journal)) {
    for (const e of JSON.parse(readFileSync(journal, "utf8")).entries)
      load(e.tag, join(outDir, `${e.tag}.sql`), e.when);
  } else {
    for (const d of readdirSync(outDir).sort()) {
      const file = join(outDir, d, "migration.sql");
      if (existsSync(file)) load(d, file);
    }
  }
  if (!migrations.length) throw new Error(`Không có migration nào trong ${outDir}.`);
} catch (e) {
  fail("Đọc file migration", e);
}

// 4. So với bảng lịch sử trong DB
let pending: Migration[] = migrations;
try {
  const full = `${client.escapeIdentifier(mSchema)}.${client.escapeIdentifier(mTable)}`;
  const { rows: found } = await client.query("select to_regclass($1) as t", [full]);
  if (found[0].t) {
    const { rows } = await client.query(`select hash, created_at from ${full}`);
    const last = rows.length ? Math.max(...rows.map((r) => Number(r.created_at))) : -1;
    const hashes = new Set(rows.map((r) => r.hash));
    pending = migrations.filter((m) => (m.when !== undefined ? m.when > last : !hashes.has(m.hash)));
  } else {
    info(`Chưa có bảng lịch sử ${mSchema}.${mTable}`);
  }
  const { rows: tables } = await client.query(
    `select schemaname || '.' || tablename as t from pg_tables
     where schemaname not in ('pg_catalog', 'information_schema') order by 1`,
  );
  info(`Bảng đang có (${tables.length}): ${tables.map((r) => r.t).join(", ") || "không có"}`);
} catch (e) {
  fail("Đọc lịch sử migration", e);
}
info(`Migration: ${migrations.length} tổng, ${pending.length} chưa áp dụng`);

// 5. Chạy thử rồi rollback
let current = "";
try {
  await client.query("BEGIN");
  await client.query("SET LOCAL lock_timeout = '5s'");
  // drizzle cũng cần tạo schema và bảng lịch sử, nên thử luôn quyền này
  current = `Tạo schema lịch sử "${mSchema}"`;
  await client.query(`CREATE SCHEMA IF NOT EXISTS ${client.escapeIdentifier(mSchema)}`);
  for (const m of pending) {
    const stmts = m.sql.split("--> statement-breakpoint").map((s) => s.trim()).filter(Boolean);
    for (const [i, s] of stmts.entries()) {
      current = `Migration ${m.name}, câu ${i + 1}/${stmts.length}:\n\n${s}\n`;
      await client.query(s);
    }
    ok(`${m.name} (${stmts.length} câu)`);
  }
  await client.query("ROLLBACK");
} catch (e) {
  await client.query("ROLLBACK").catch(() => {});
  await client.end().catch(() => {});
  fail(current, e);
}
await client.end();
console.log(
  pending.length
    ? "\nChạy thử không lỗi, đã rollback. Giờ có thể chạy: bun run db:migrate"
    : "\nKhông còn migration nào cần chạy.",
);
