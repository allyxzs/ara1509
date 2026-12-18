
import { test } from "node:test";
import assert from "node:assert/strict";
import { analyze, demo, graficoSeries } from "../src/core.ts";
import { handle } from "../src/main.ts";

test("demo audit is exact and deterministic", () => {
  const d = demo();
  assert.equal(d.gross, 5340);
  assert.equal(d.totalDeductions, 1497.92);
  assert.equal(d.net, 3842.08);
  assert.ok(d.flags.includes("fgts_as_deduction"));
  assert.ok(!d.flags.includes("transport_over_cap")); // 300 = exactly 6% of 5000
  assert.ok(!d.flags.includes("net_mismatch"));
  assert.deepEqual(demo(), d);
});

test("transport above the 6% cap is flagged", () => {
  const r = analyze({ baseSalary: 2000, items: [
    { label: "VT", code: "VT", kind: "deduction", amount: 200 }] });
  assert.ok(r.flags.includes("transport_over_cap"));
});

test("unknown code and net mismatch are flagged", () => {
  const r = analyze({ baseSalary: 1000, expectedNet: 900, items: [
    { label: "Mystery", code: "XYZ", kind: "deduction", amount: 50 }] });
  assert.ok(r.flags.includes("unknown_code"));
  assert.ok(r.flags.includes("net_mismatch"));
  assert.equal(r.rows[0].note, "unknown");
});

test("clean payslip looks consistent", () => {
  const r = analyze({ baseSalary: 3000, items: [
    { label: "INSS", code: "INSS", kind: "deduction", amount: 260 }] });
  assert.deepEqual(r.flags, ["looks_consistent"]);
});

test("validation", () => {
  assert.throws(() => analyze({ baseSalary: -1, items: [] }));
  assert.throws(() => analyze({ baseSalary: 1, items: [
    { label: "x", code: "INSS", kind: "bogus" as never, amount: 1 }] }));
});

test("chart series and POST endpoint", () => {
  assert.ok(graficoSeries().length >= 4);
  const ok = handle("POST", "/api/audit", JSON.stringify({ baseSalary: 1000, items: [] }));
  assert.equal(JSON.parse(ok.body).net, 1000);
  assert.equal(handle("POST", "/api/audit", "nope").status, 400);
});
