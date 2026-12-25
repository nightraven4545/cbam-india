import { describe, expect, it } from "vitest";
import { LINES, billByYear, indiaBill, lineCost, quotaFill } from "./india";

// 2026 quarterly average, then the ECB futures path, then +3% a year.
const PATH: Record<number, number> = { 2026: 79.61, 2027: 86.6, 2028: 89.6, 2029: 92.9 };
const price = (y: number) => PATH[y] ?? 92.9 * Math.pow(1.03, y - 2029);

describe("all Indian steel", () => {
  it("2025 volumes match Eurostat: about 4.06 Mt of CBAM iron and steel", () => {
    expect(LINES.reduce((a, l) => a + l.kt[2], 0)).toBeCloseTo(4056.7, 0);
  });
  it("the quota adds up to the 1,943,527 t India holds under Reg. (EU) 2026/2819", () => {
    expect(LINES.reduce((a, l) => a + (l.quota ? l.quota[0] + l.quota[1] : 0), 0)).toBeCloseTo(1943.5, 0);
  });
  // Reference values come from a separate 8-digit calculation in Python on the Official Journal tables and Eurostat DS-045409.
  it("reproduces the independent 8-digit bill with and without the quota", () => {
    expect(indiaBill({ price }) / 1e9).toBeCloseTo(13.03, 1);
    expect(indiaBill({ price, quota: false }) / 1e9).toBeCloseTo(16.91, 1);
  });
  it("with the quota in, the base year hardly matters", () => {
    expect(indiaBill({ price, vintage: 2023 }) / 1e9).toBeCloseTo(13.1, 0);
    expect(indiaBill({ price, vintage: 2024 }) / 1e9).toBeCloseTo(12.8, 0);
  });
  it("a hot-rolled line costs the legal €277.60 at €82.32", () => {
    expect(lineCost({ ...LINES[0], defaultValue: 4.28, bench: [1.37, 1.37] }, 2026, 82.32)).toBeCloseTo(277.6, 1);
  });
  it("the quota cuts total tonnes by about 22%, and the yearly bill adds up to the total", () => {
    const f = quotaFill();
    expect(f.before).toBeGreaterThan(f.after);
    expect(1 - f.after / f.before).toBeCloseTo(0.22, 2);
    const y = billByYear({ price });
    expect(y.reduce((a, r) => a + r.total, 0)).toBeCloseTo(indiaBill({ price }), 0);
    for (const r of y) expect(Object.values(r.groups).reduce((a, b) => a + b, 0)).toBeCloseTo(r.total, 0);
  });
});
