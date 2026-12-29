// Migration 0011 and its rollback on a real Postgres that lives only while the test runs.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, beforeEach, test } from "node:test";
import EmbeddedPostgres from "embedded-postgres";

const SUPABASE = new URL("../supabase/", import.meta.url);
const sql = (path) => readFileSync(new URL(path, SUPABASE), "utf8");
const MIGRATION = sql("migrations/0011_safe_reports.sql");
const ROLLBACK = sql("rollback/0011_safe_reports.sql");
const NEW_TOKENS = sql("manual/replace_staff_tokens.sql");
const CHECK = sql("manual/check_before_0011.sql");

const dir = mkdtempSync(join(tmpdir(), "queuelive-pg-"));
let pg, owner, visitor, second;
let perh, other, token;

const freePort = () =>
  new Promise((resolve) => {
    const server = createServer().listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });

/** A connection with the rights of the site: PostgREST works as the role anon. */
async function connect(role) {
  const client = pg.getPgClient("site");
  await client.connect();
  if (role) await client.query(`set role ${role}`);
  return client;
}

before(async () => {
  pg = new EmbeddedPostgres({
    databaseDir: dir,
    port: await freePort(),
    persistent: false,
    initdbFlags: ["--locale=C", "--encoding=UTF8"],
    onLog: () => {},
  });
  await pg.initialise();
  await pg.start();
  await pg.createDatabase("site");
  owner = await connect();
  // What Supabase has before our first migration.
  await owner.query(`
    create role anon; create role authenticated;
    alter default privileges in schema public grant all on tables to anon, authenticated;
    create schema extensions;
    create extension pgcrypto with schema extensions;
    alter database site set search_path = "$user", public, extensions;
    set search_path = "$user", public, extensions;
    create publication supabase_realtime;
    create schema storage;
    create table storage.buckets (id text primary key, name text, public boolean,
      file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (bucket_id text);`);
  const folder = new URL("migrations/", SUPABASE);
  for (const file of readdirSync(folder).sort()) if (file < "0011") await owner.query(sql(`migrations/${file}`));
  const { rows } = await owner.query(
    "select l.id, s.token from locations l join staff_tokens s on s.location_id = l.id order by l.name"
  );
  [{ id: perh, token }, { id: other }] = rows;
  visitor = await connect("anon");
  second = await connect("anon");
});

after(async () => {
  for (const client of [owner, visitor, second]) await client?.end();
  await pg?.stop();
  rmSync(dir, { recursive: true, force: true });
});

let migrated = false;
async function migrate(on) {
  if (migrated !== on) await owner.query(on ? MIGRATION : ROLLBACK);
  migrated = on;
}
beforeEach(async () => {
  await migrate(true);
  await owner.query("delete from queue_reports");
});

const report = (over = {}) => ({
  id: randomUUID(),
  location_id: perh,
  load_level: "medium",
  device_id: randomUUID(),
  ...over,
});
/** "saved", or the error as the site sees it. */
async function insert(row, client = visitor) {
  const keys = Object.keys(row);
  try {
    await client.query(
      `insert into queue_reports (${keys}) values (${keys.map((_, i) => `$${i + 1}`)})`,
      Object.values(row)
    );
    return "saved";
  } catch (error) {
    return error.code === "P0001" ? error.message : `${error.code} ${error.message}`;
  }
}
async function staff(args, client = visitor) {
  const names = Object.keys(args);
  try {
    const { rows } = await client.query(
      `select staff_report(${names.map((n, i) => `${n} => $${i + 1}`)}) as at`,
      Object.values(args)
    );
    return rows[0].at;
  } catch (error) {
    return error.message;
  }
}
const stored = async (id) =>
  (
    await owner.query(
      `select *, round(extract(epoch from received_at - created_at))::int as counted,
         abs(extract(epoch from clock_timestamp() - received_at)) < 60 as just_now
       from queue_reports ${id ? "where id = $1" : ""} order by created_at desc`,
      id ? [id] : []
    )
  ).rows;

test("the time of a report is counted back by the server: 0, 29 and 31 minutes", async () => {
  for (const [age, counted] of [[0, 0], [29 * 60, 29 * 60], [30 * 60, 30 * 60], [null, 0], [-3600, 0]]) {
    const row = report({ age_seconds: age });
    assert.equal(await insert(row), "saved", `age ${age}`);
    const [saved] = await stored(row.id);
    assert.equal(saved.counted, counted, `age ${age}`);
    assert.ok(saved.just_now);
  }
  const old = report({ age_seconds: 31 * 60 });
  assert.equal(await insert(old), "too_old");
  assert.equal((await stored(old.id)).length, 0);
  // The staff too: an old answer must not replace a newer one.
  assert.equal(await staff({ p_token: token, p_wait: "lt1", p_age_seconds: 31 * 60 }), "too_old");
});

test("a wrong clock or a forger cannot set created_at or received_at", async () => {
  for (const time of ["2020-01-01T00:00:00Z", "2099-01-01T00:00:00Z"]) {
    const row = report({ created_at: time, received_at: time, age_seconds: 60 });
    assert.equal(await insert(row), "saved");
    const [saved] = await stored(row.id);
    assert.equal(saved.counted, 60);
    assert.ok(saved.just_now);
    const changed = await visitor.query("update queue_reports set created_at = $1, received_at = $1", [time]);
    assert.equal(changed.rowCount, 0);
  }
  assert.equal((await visitor.query("delete from queue_reports")).rowCount, 0);
  assert.equal((await stored()).length, 2);
});

test("the same report again is one row, also when the limit or the age would refuse it", async () => {
  const row = report({ age_seconds: 5 });
  assert.equal(await insert(row), "saved");
  assert.equal(await insert({ ...row, age_seconds: 9 }), "23505 already_saved");
  assert.equal(await insert({ ...row, age_seconds: 40 * 60 }), "23505 already_saved");
  const all = await stored();
  assert.equal(all.length, 1);
  assert.equal(all[0].counted, 5);
});

test("somebody else's id is an error, not a success", async () => {
  const row = report();
  await insert(row);
  assert.equal(await insert(report({ id: row.id, location_id: other })), "id_taken");
  assert.equal(await staff({ p_token: token, p_wait: "lt1", p_id: row.id }), "id_taken");
  const id = randomUUID();
  assert.ok((await staff({ p_token: token, p_wait: "lt1", p_id: id })) instanceof Date);
  assert.equal(await insert(report({ id })), "id_taken");
  assert.equal((await stored()).length, 2);
});

test("two requests at the same moment: one row", async () => {
  for (let i = 0; i < 20; i++) {
    const row = report();
    const answers = await Promise.all([insert(row, visitor), insert(row, second)]);
    assert.deepEqual(answers.sort(), ["23505 already_saved", "saved"]);
    const tap = { p_token: token, p_wait: "gt5", p_id: randomUUID() };
    const [a, b] = await Promise.all([staff(tap, visitor), staff(tap, second)]);
    assert.equal(+a, +b);
    assert.ok(a instanceof Date);
  }
  assert.equal((await stored()).length, 40);

  // The second one really waits while the first is not finished yet.
  const row = report();
  await visitor.query("begin");
  assert.equal(await insert(row, visitor), "saved");
  let done = false;
  const waiting = insert(row, second).then((answer) => ((done = true), answer));
  await new Promise((resolve) => setTimeout(resolve, 200));
  assert.equal(done, false);
  await visitor.query("commit");
  assert.equal(await waiting, "23505 already_saved");
});

test("a visitor: once in 30 minutes for a hospital, whatever age is claimed", async () => {
  const device_id = randomUUID();
  assert.equal(await insert(report({ device_id, age_seconds: 1799 })), "saved");
  assert.equal(await insert(report({ device_id })), "rate_limited");
  assert.equal(await insert(report({ device_id, location_id: other })), "saved");
  const pair = randomUUID();
  const answers = await Promise.all([
    insert(report({ device_id: pair }), visitor),
    insert(report({ device_id: pair }), second),
  ]);
  assert.deepEqual(answers.sort(), ["rate_limited", "saved"]);
});

test("the staff correct themselves at once, and the last tap wins", async () => {
  await staff({ p_token: token, p_wait: "lt1" });
  await staff({ p_token: token, p_wait: "gt5", p_age_seconds: 0 });
  assert.deepEqual((await stored()).map((r) => r.load_level), ["high", "low"]);
  // A tap from five minutes ago that arrives late does not replace the newer one.
  await staff({ p_token: token, p_wait: "1to3", p_age_seconds: 300 });
  assert.equal((await stored())[0].load_level, "high");
});

test("the staff give one of the visitor's four answers", async () => {
  for (const [wait, level] of [["lt1", "low"], ["1to3", "medium"], ["3to5", "high"], ["gt5", "high"]]) {
    const id = randomUUID();
    assert.ok((await staff({ p_token: token, p_wait: wait, p_id: id })) instanceof Date);
    const [saved] = await stored(id);
    assert.deepEqual([saved.wait_bucket, saved.load_level, saved.source], [wait, level, "staff"]);
  }
  for (const wrong of ["high", "", null]) assert.match(await staff({ p_token: token, p_wait: wrong }), /null value in column "load_level"/);
  assert.equal((await stored()).length, 4);
});

test("new staff links: before and after 0011, the old ones stop at once", async () => {
  const find = async (key) => (await visitor.query("select id from staff_location('perh', $1)", [key])).rows;
  for (const on of [false, true]) {
    await migrate(on);
    const old = token;
    assert.equal((await find(old))[0].id, perh);
    const { rows } = await owner.query(NEW_TOKENS);
    assert.deepEqual(rows.map((r) => r.link.split("#")[0]).sort(), ["/staff/ida-tallinna", "/staff/laane-tallinna", "/staff/lastehaigla", "/staff/perh"]);
    const keys = rows.map((r) => r.link.split("#")[1]);
    for (const key of keys) assert.match(key, /^[0-9a-f]{64}$/);
    assert.equal(new Set(keys).size, 4);
    token = (await owner.query("select token from staff_tokens where location_id = $1", [perh])).rows[0].token;
    assert.ok(keys.includes(token) && token !== old);
    assert.equal((await find(old)).length, 0);
    assert.equal((await find(token))[0].id, perh);
  }
  assert.equal(await staff({ p_token: "wrong", p_wait: "lt1" }), "invalid_token");
  assert.ok((await staff({ p_token: token, p_wait: "lt1" })) instanceof Date);
});

test("the check before 0011 only reads, shows no token and gives what docs/DB.md expects", async () => {
  await migrate(false);
  await owner.query("begin transaction read only");
  const { rows } = await owner.query(CHECK);
  await owner.query("commit");
  const text = rows.map((r) => `${r.what} | ${r.name} | ${r.detail}`).join("\n");
  assert.ok(!text.includes(token));
  const docs = readFileSync(new URL("../docs/DB.md", SUPABASE), "utf8").replaceAll("\r\n", "\n");
  assert.ok(docs.includes(text), text);
});

test("a visitor cannot pass for the staff", async () => {
  assert.match(await insert(report({ source: "staff" })), /^42501 .*row-level security/);
  assert.equal(await staff({ p_token: "wrong", p_wait: "lt1" }), "invalid_token");
  await assert.rejects(visitor.query("select * from staff_tokens"), /permission denied/);
  assert.equal((await stored()).length, 0);
});

test("rights: the migration adds nothing but the staff function", async () => {
  const rights = async () => {
    const { rows } = await owner.query(`
      select 'policy ' || tablename || ' ' || policyname || ' ' || cmd as what from pg_policies where schemaname = 'public'
      union all select 'table ' || table_name || ' ' || privilege_type from information_schema.role_table_grants
        where grantee = 'anon' and table_schema = 'public'
      union all select 'rls ' || relname from pg_class where relrowsecurity and relnamespace = 'public'::regnamespace
      order by 1`);
    return rows.map((r) => r.what);
  };
  const withIt = await rights();
  await migrate(false);
  assert.deepEqual(await rights(), withIt);
});

test("a row from before the migration counts for the limit", async () => {
  await migrate(false);
  const old = report();
  assert.equal(await insert(old), "saved");
  await migrate(true);
  assert.equal(await insert(report({ device_id: old.device_id })), "rate_limited");
  assert.equal((await stored(old.id)).length, 1);
});

test("rollback: rows stay, the old way of writing works, and 0011 can come back", async () => {
  await insert(report({ wait_bucket: "gt5" }));
  await migrate(false);
  assert.equal(await insert(report({ created_at: new Date().toISOString() })), "saved");
  const { rows } = await owner.query("select * from queue_reports");
  assert.equal(rows.length, 2);
  for (const column of ["wait_bucket", "age_seconds", "received_at"]) assert.ok(!(column in rows[0]));
  await migrate(true);
  assert.equal(await insert(report()), "saved");
});

// The site that is on the branch master now writes exactly these rows.
test("the old site: visitors write before and after 0011, the staff only before", async () => {
  const { rows } = await owner.query("select id from departments where location_id = $1 limit 1", [perh]);
  const old = (over) => ({ location_id: perh, department_id: rows[0].id, load_level: "low", ...over });
  const kiosk = old({ device_id: `staff-kiosk:${perh}`, source: "staff" });
  await migrate(false);
  assert.equal(await insert(old({ device_id: "a" })), "saved");
  assert.equal(await insert(kiosk), "saved");
  await migrate(true);
  assert.equal(await insert(old({ device_id: "b" })), "saved");
  assert.match(await insert(kiosk), /^42501/);
});
