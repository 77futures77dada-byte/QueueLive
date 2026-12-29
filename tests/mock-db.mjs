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
});
let state = initial();

const body = (req) =>
  new Promise((resolve) => {
    let text = "";
    req.on("data", (c) => (text += c));
    req.on("end", () => resolve(text ? JSON.parse(text) : null));
  });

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

  if (url.pathname === "/rest/v1/queue_reports") {
    if (req.method === "GET") {
      const since = Date.parse(url.searchParams.get("created_at")?.replace("gte.", "") ?? 0);
      return send(
        200,
        state.rows
          .filter((r) => Date.parse(r.created_at) >= since)
          .map((r) => (state.migrated ? { wait_bucket: null, ...r } : r))
      );
    }
    if (!state.migrated && "wait_bucket" in data)
      return send(400, { code: "PGRST204", message: "Could not find the 'wait_bucket' column" });
    if (state.migrated && data.source === "staff")
      return send(403, { code: "42501", message: "new row violates row-level security policy" });
    if (state.rateLimited) return send(400, { code: "P0001", message: "rate_limited" });
    const row = { source: "public", created_at: new Date().toISOString(), ...data };
    state.inserts.push(row);
    state.rows.push(row);
    return send(201);
  }
  if (url.pathname === "/rest/v1/rpc/staff_location") {
    const ok = data.p_token === STAFF_TOKEN && data.p_slug === "perh";
    return send(200, ok ? [{ id: PERH, name: "Põhja-Eesti Regionaalhaigla" }] : []);
  }
  if (url.pathname === "/rest/v1/rpc/staff_report") {
    if (!state.migrated)
      return send(404, { code: "PGRST202", message: "Could not find the function" });
    if (data.p_token !== STAFF_TOKEN) return send(400, { code: "P0001", message: "invalid_token" });
    const created_at = new Date().toISOString();
    const row = {
      location_id: PERH,
      load_level: data.p_level,
      device_id: "staff",
      source: "staff",
      created_at,
    };
    state.inserts.push(row);
    state.rows.push(row);
    return send(200, created_at);
  }
  return send(404, { message: `mock has no ${url.pathname}` });
}).listen(PORT, () => console.log(`mock db on ${PORT}`));
