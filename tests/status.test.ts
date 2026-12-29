import assert from "node:assert/strict";
import { test } from "node:test";
import { currentWait, gaugeLevel, hospitalStatus, type StatusReport } from "../lib/status.ts";

const NOW = Date.parse("2026-12-29T03:00:00Z");
const report = (minutesAgo: number, over: Partial<StatusReport> = {}): StatusReport => ({
  location_id: "a",
  load_level: "low",
  source: "public",
  device_id: `device-${minutesAgo}`,
  created_at: new Date(NOW - minutesAgo * 60_000).toISOString(),
  ...over,
});
const at = (...reports: StatusReport[]) => hospitalStatus(reports, "a", NOW);

test("no reports: nothing to show, the official wait stays", () => {
  assert.deepEqual(at(), { staff: null, visitors: null });
  assert.equal(currentWait(at()), null);
  assert.equal(currentWait(null), null);
});

test("two hours is fresh, a minute more is not", () => {
  const staff = { source: "staff" as const };
  assert.ok(at(report(120, staff)).staff);
  assert.equal(at(report(121, staff)).staff, null);
  assert.equal(at(report(121), report(122)).visitors, null);
});

test("a report from the future is ignored", () => {
  assert.equal(at(report(-60, { source: "staff" })).staff, null);
});

test("another hospital's report does not count", () => {
  assert.equal(at(report(1, { location_id: "b" })).visitors, null);
});

test("one visitor is counted but does not set the status", () => {
  const status = at(report(5));
  assert.equal(status.visitors?.count, 1);
  assert.equal(status.visitors?.wait, null);
  assert.equal(currentWait(status), null);
});

test("many reports from one device are one visitor", () => {
  const same = { device_id: "x" };
  const status = at(report(1, same), report(40, same), report(80, same));
  assert.equal(status.visitors?.count, 1);
  assert.equal(currentWait(status), null);
});

test("two visitors set the status, and the longer answer wins", () => {
  const status = at(report(5), report(9, { load_level: "high" }));
  assert.equal(status.visitors?.count, 2);
  assert.equal(currentWait(status), "gt3");
});

test("one outlier does not beat two that agree", () => {
  const medium = { load_level: "medium" as const };
  assert.equal(currentWait(at(report(1, { load_level: "high" }), report(2, medium), report(3, medium))), "1to3");
});

test("the exact answer is used when the database has it", () => {
  const long = { load_level: "high" as const, wait_bucket: "gt5" };
  assert.equal(currentWait(at(report(1, long), report(2, long))), "gt5");
  const odd = { load_level: "high" as const, wait_bucket: "nonsense" };
  assert.equal(currentWait(at(report(1, odd), report(2, odd))), "gt3");
});

test("staff come before visitors, and the latest staff report counts", () => {
  const status = at(
    report(1, { load_level: "high" }),
    report(2, { load_level: "high" }),
    report(30, { source: "staff", load_level: "low" }),
    report(10, { source: "staff", load_level: "medium" })
  );
  assert.equal(currentWait(status), "1to3");
  assert.equal(status.staff?.at, report(10).created_at);
  assert.equal(status.visitors?.count, 2);
});

test("bars grow with the wait", () => {
  assert.deepEqual((["lt1", "1to3", "gt3", "gt5"] as const).map(gaugeLevel), [1, 2, 3, 3]);
});
