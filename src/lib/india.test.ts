import { describe, expect, it } from "vitest";
import { LINES, billByYear, headline, indiaBill, indiaCsv, lineCost, quotaFill } from "./india";
import { YEARS } from "./cbam";

describe("all Indian steel", () => {
  it("2025 volumes match Eurostat: about 4.06 Mt of CBAM iron and steel", () => {
    expect(LINES.reduce((a, l) => a + l.kt[2], 0)).toBeCloseTo(4056.7, 0);
  });
  it("the quota adds up to the 1,943,527 t India holds under Reg. (EU) 2026/2819", () => {
    expect(LINES.reduce((a, l) => a + (l.quota ? l.quota[0] + l.quota[1] : 0), 0)).toBeCloseTo(1943.5, 0);
  });
  // Reference values come from a separate 8-digit calculation in Python on the Official Journal tables and Eurostat DS-045409.
  it("reproduces the independent 8-digit bill with and without the quota", () => {
    expect(indiaBill() / 1e9).toBeCloseTo(13.03, 1);
    expect(indiaBill({ quota: false }) / 1e9).toBeCloseTo(16.91, 1);
  });
  it("with the quota in, the base year hardly matters", () => {
    expect(indiaBill({ vintage: 2023 }) / 1e9).toBeCloseTo(13.1, 0);
    expect(indiaBill({ vintage: 2024 }) / 1e9).toBeCloseTo(12.8, 0);
  });
  it("the published range brackets the base: about €13bn, tests from about €11bn to €17bn", () => {
    const h = headline();
    expect(Math.round(h.base / 1e9)).toBe(13);
    expect(Math.round(h.high / 1e9)).toBe(17);
    expect(h.low).toBe(Math.min(...h.tests.map((t) => t.value)));
    expect(h.low).toBeLessThan(h.base);
    expect(h.exporters).toBeCloseTo(h.base / 2, 0);
    expect(h.discounted).toBeLessThan(h.base);
    expect(h.unmeasured).toBeCloseTo(0.37, 1);
  });
  it("a hot-rolled line costs the legal €277.60 at €82.32", () => {
    expect(lineCost({ ...LINES[0], defaultValue: 4.28, bench: [1.37, 1.37] }, 2026, 82.32)).toBeCloseTo(277.6, 1);
  });
  it("the quota cuts total tonnes by about 22%, and the yearly bill adds up to the total", () => {
    const f = quotaFill();
    expect(f.before).toBeGreaterThan(f.after);
    expect(1 - f.after / f.before).toBeCloseTo(0.22, 2);
    const y = billByYear();
    expect(y.reduce((a, r) => a + r.total, 0)).toBeCloseTo(indiaBill(), 0);
    for (const r of y) expect(Object.values(r.groups).reduce((a, b) => a + b, 0)).toBeCloseTo(r.total, 0);
  });
});

describe("data CSV", () => {
  const rows = indiaCsv().trim().split("\n").map((l) => [...l.matchAll(/"([^"]*)"|([^,]+)/g)].map((m) => m[1] ?? m[2]));
  const col = (n: string) => rows[0].indexOf(n);
  it("has one row per product and year, every row with every column", () => {
    expect(rows.length).toBe(1 + LINES.length * YEARS.length);
    for (const r of rows) expect(r.length, r.join()).toBe(rows[0].length);
  });
  it("is plain ASCII, so Excel opens it without garbled dashes", () => expect(indiaCsv()).toMatch(/^[\x00-\x7F]*$/));
  it("adds up to the headline bill", () => {
    const sum = rows.slice(1).reduce((a, r) => a + Number(r[col("bill_eur")]), 0);
    expect(sum / 1e9).toBeCloseTo(indiaBill() / 1e9, 5);
  });
  it("lets a reader rebuild each cost from the columns beside it", () => {
    for (const r of rows.slice(1)) {
      const v = (n: string) => Number(r[col(n)]);
      const cost = Math.max(0, v("default_tco2_per_t") * (1 + v("markup")) - v("cbam_factor") * v("benchmark_tco2_per_t")) * v("certificate_price_eur");
      expect(v("cbam_eur_per_t")).toBeCloseTo(cost, 1);
      expect(v("bill_eur") / 1e6).toBeCloseTo((cost * v("tonnes")) / 1e6, 1);
    }
  });
});
