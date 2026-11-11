// 운영 DB baslimbus.identity 읽기 전용 덤프 (id, sinner_id, name, health)
// 사용법:  node docs/dataRefine/read_identity_db.cjs <out.json>
//
// - 접속 정보: ../Limbus-BackRepo/.env (spring.datasource.*). 자격증명은 출력하지 않는다.
// - BEGIN TRANSACTION READ ONLY 안에서 identity 테이블만 SELECT. 쓰기 불가.
// - pg 드라이버는 Frontend/node_modules/pg 사용.
const fs = require("fs");
const path = require("path");
const { Client } = require("pg");

const OUT = process.argv[2];
if (!OUT) { console.error("사용법: node read_identity_db.cjs <out.json>"); process.exit(1); }

const ENV_PATH = path.resolve(__dirname, "../../../Limbus-BackRepo/.env");
const env = Object.fromEntries(
  fs.readFileSync(ENV_PATH, "utf8")
    .split(/\r?\n/).filter((l) => l.includes("=") && !l.startsWith("#"))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()]),
);
const url = new URL(env["spring.datasource.url"].replace(/^jdbc:/, ""));

(async () => {
  const c = new Client({
    host: url.hostname,
    port: Number(url.port),
    database: url.pathname.slice(1),
    user: env["spring.datasource.username"] || url.searchParams.get("user"),
    password: env["spring.datasource.password"],
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 10000,
  });
  await c.connect();
  try {
    await c.query("BEGIN TRANSACTION READ ONLY");
    const ro = await c.query("select current_setting('transaction_read_only') ro");
    const r = await c.query("select id, sinner_id, name, health from baslimbus.identity order by id");
    await c.query("COMMIT");
    fs.writeFileSync(OUT, JSON.stringify(r.rows, null, 2), "utf8");
    console.log(`transaction_read_only: ${ro.rows[0].ro} | rows: ${r.rows.length} -> ${OUT}`);
  } catch (e) {
    await c.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    await c.end();
  }
})().catch((e) => { console.error("FAIL:", e.code || "", e.message); process.exit(1); });
