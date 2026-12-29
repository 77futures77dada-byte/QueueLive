// A tiny stand-in for the Supabase REST API, so tests never touch the real
// database. Tests steer it through /__test: set rows, read inserts, go down.
import { createServer } from "node:http";

const PORT = Number(process.env.MOCK_PORT ?? 3399);
export const STAFF_TOKEN = "test-token";
const PERH = "9ccc33a0-4fe4-477b-855c-0d46c2b9bd47";

const initial = () => ({
  rows: [],
  inserts: [],
  /** down: every request fails. migrated: 0011 has been applied. */
  down: false,
  migrated: true,
  rateLimited: false,
  /** Every n-th report is stored, but the answer is lost on the way back. */
  loseEvery: 0,
  /** Every n-th report is cut off before it is stored. Chrome repeats some of these by itself. */
  failEvery: 0,
  tries: 0,
});
let state = initial();

const body = (req) =>
  new Promise((resolve) => {
    let text = "";
    req.on("data", (c) => (text += c));
    req.on("end", () => resolve(text ? JSON.parse(text) : null));
  });

/** As the trigger of migration 0011: ids, the age and the server's time. Null when it is stored. */
function store(row) {
  const known = state.inserts.find((r) => r.id === row.id);
  if (state.migrated) {
    if (known)
      return known.location_id === row.location_id && known.source === row.source
        ? { code: "23505", message: "already_saved" }
        : { code: "P0001", message: "id_taken" };
    const age = Math.max(0, row.age_seconds ?? 0);
    if (age > 1800) return { code: "P0001", message: "too_old" };
    row.created_at = new Date(Date.now() - age * 1000).toISOString();
  } else {
    if (known) return { code: "23505", message: "duplicate key value" };
    row.created_at ??= new Date().toISOString();
  }
  state.inserts.push(row);
  state.rows.push(row);
  return null;
}

createServer(async (req, res) => {
  const url = new URL(req.url, "http://mock");
  const send = (status, data) => {
    res.writeHead(status, {
      "content-type": "application/json",
      "access-control-allow-origin": "*",
      "access-control-allow-headers": "*",
      "access-control-allow-methods": "*",
    });
    res.end(data === undefined ? "" : JSON.stringify(data));
  };
  if (req.method === "OPTIONS") return send(200);
  const data = req.method === "POST" ? await body(req) : null;

  if (url.pathname === "/__test") {
    if (data) state = { ...initial(), ...data };
    return send(200, state);
  }
  if (state.down) return send(503, { message: "down" });
  const writes = req.method === "POST" && /queue_reports|staff_report/.test(url.pathname);
  if (writes) state.tries++;
  if (writes && state.failEvery && state.tries % state.failEvery === 0) return res.destroy();
  const loses = writes && state.loseEvery && state.tries % state.loseEvery === 0;

  if (url.pathname === "/rest/v1/queue_reports") {
    if (req.method === "GET") {
      const since = Date.parse(url.searchParams.get("created_at")?.replace("gte.", "") ?? 0);
      const id = url.searchParams.get("id")?.replace("eq.", "");
      return send(
        200,
        state.rows
          .filter((r) => Date.parse(r.created_at) >= since && (!id || r.id === id))
          .map((r) => (state.migrated ? { wait_bucket: null, ...r } : r))
      );
    }
    if (!state.migrated && ("wait_bucket" in data || "age_seconds" in data))
      return send(400, { code: "PGRST204", message: "Could not find the 'age_seconds' column" });
    if (state.migrated && data.source === "staff")
      return send(403, { code: "42501", message: "new row violates row-level security policy" });
    if (state.rateLimited) return send(400, { code: "P0001", message: "rate_limited" });
    const problem = store({ source: "public", ...data });
    if (loses) return send(504, { message: "gateway timeout" });
    return problem ? send(problem.code === "23505" ? 409 : 400, problem) : send(201);
  }
  if (url.pathname === "/rest/v1/rpc/staff_location") {
    const ok = data.p_token === STAFF_TOKEN && data.p_slug === "perh";
    return send(200, ok ? [{ id: PERH, name: "Põhja-Eesti Regionaalhaigla" }] : []);
  }
  if (url.pathname === "/rest/v1/rpc/staff_report") {
    if (!state.migrated)
      return send(404, { code: "PGRST202", message: "Could not find the function" });
    if (data.p_token !== STAFF_TOKEN) return send(400, { code: "P0001", message: "invalid_token" });
    const load_level = { lt1: "low", "1to3": "medium", "3to5": "high", gt5: "high" }[data.p_wait];
    if (!load_level) return send(400, { code: "23502", message: "null value in column load_level" });
    const id = data.p_id ?? crypto.randomUUID();
    const problem = store({
      id,
      location_id: PERH,
      load_level,
      wait_bucket: data.p_wait,
      device_id: "staff",
      source: "staff",
      age_seconds: data.p_age_seconds,
    });
    if (loses) return send(504, { message: "gateway timeout" });
    if (problem && problem.code !== "23505") return send(400, problem);
    return send(200, state.inserts.find((r) => r.id === id).created_at);
  }
  return send(404, { message: `mock has no ${url.pathname}` });
}).listen(PORT, () => console.log(`mock db on ${PORT}`));
