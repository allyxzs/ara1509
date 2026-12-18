
// ARA 1509 Payslip Auditor — deduction-by-deduction audit with plain
// explanations. Local, deterministic, zero dependencies.
// Educational planning tool: not legal advice, does not replace a lawyer
// or an accountant.

export interface Item { label: string; code: string; kind: "earning" | "deduction"; amount: number }
export interface Input { baseSalary: number; items: Item[]; expectedNet?: number }
export interface Row { code: string; label: string; kind: string; amount: number; note: string }
export interface Result {
  gross: number; totalEarnings: number; totalDeductions: number; net: number;
  deductionRate: number; flagCount: number; itemCount: number;
  flags: string[]; rows: Row[];
}

export const KNOWN: Record<string, string> = {
  INSS: "inss", IRRF: "irrf", FGTS: "fgts", VT: "vt", VR: "vr",
  HEALTH: "health", UNION: "union", LOAN: "loan", OVERTIME: "overtime",
  BONUS: "bonus", OTHER: "other",
};
const r2 = (v: number): number => Math.round(v * 100) / 100;

export function analyze(input: Input): Result {
  if (!input || !(input.baseSalary >= 0)) throw new Error("baseSalary must be >= 0");
  if (!Array.isArray(input.items)) throw new Error("items must be an array");
  let earnings = 0, deductions = 0;
  const flags = new Set<string>();
  const rows: Row[] = input.items.map((it) => {
    if (it.kind !== "earning" && it.kind !== "deduction")
      throw new Error("kind must be earning or deduction: " + it.label);
    if (!(it.amount >= 0)) throw new Error("amount must be >= 0: " + it.label);
    const code = String(it.code || "OTHER").toUpperCase();
    if (it.kind === "earning") earnings += it.amount; else deductions += it.amount;
    if (!(code in KNOWN)) flags.add("unknown_code");
    if (code === "FGTS" && it.kind === "deduction") flags.add("fgts_as_deduction");
    if (code === "VT" && it.kind === "deduction" && it.amount > input.baseSalary * 0.06 + 0.005)
      flags.add("transport_over_cap");
    return { code, label: it.label, kind: it.kind, amount: r2(it.amount),
             note: KNOWN[code] || "unknown" };
  });
  const gross = input.baseSalary + earnings;
  const net = gross - deductions;
  const rate = gross > 0 ? (deductions / gross) * 100 : 0;
  if (rate > 35) flags.add("high_deductions");
  if (input.expectedNet !== undefined && Math.abs(input.expectedNet - net) > 0.01)
    flags.add("net_mismatch");
  if (flags.size === 0) flags.add("looks_consistent");
  const flagList = [...flags];
  return {
    gross: r2(gross), totalEarnings: r2(earnings), totalDeductions: r2(deductions),
    net: r2(net), deductionRate: r2(rate), flagCount: flagList.length,
    itemCount: input.items.length, flags: flagList, rows,
  };
}

export const DEMO_INPUT: Input = {
  baseSalary: 5000, expectedNet: 3842.08,
  items: [
    { label: "Overtime 50%", code: "OVERTIME", kind: "earning", amount: 340 },
    { label: "INSS contribution", code: "INSS", kind: "deduction", amount: 518.82 },
    { label: "Income tax withheld", code: "IRRF", kind: "deduction", amount: 412.10 },
    { label: "Transport voucher", code: "VT", kind: "deduction", amount: 300 },
    { label: "Health plan copay", code: "HEALTH", kind: "deduction", amount: 267 },
    { label: "FGTS (shown as deduction)", code: "FGTS", kind: "deduction", amount: 0 },
  ],
};

export function demo(): Result { return analyze(DEMO_INPUT); }

export function graficoSeries(): { label: string; value: number }[] {
  return demo().rows.filter((r) => r.amount > 0)
    .map((r) => ({ label: r.code, value: r.amount }));
}
