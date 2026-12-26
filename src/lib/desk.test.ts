import { describe, expect, it } from "vitest";
import { cbamCostPerTonne, PRICE_2026, priceIn } from "./cbam";
import { DEFAULT_RISK } from "./risk";
import { FX } from "./data";
import { atRisk, BOOK, cashCalendar, coverForLimit, crore, DESK_YEARS, deskPrice, explain, hedgeValue, holding, INR_HIGH_2026, LIFECYCLE, owed, position, STRESS, valueAtRisk } from "./desk";

const row = (cover: number, year: number) => position(cover).find((r) => r.year === year)!;

describe("position", () => {
  it("owes 89,850 certificates on 100,000 t of coil at 2.2 t in 2027", () => {
    expect(BOOK).toEqual({ tonnes: 100_000, intensity: 2.2 });
    expect(owed(2027)).toBeCloseTo(89_850, 6);
  });

  it("agrees with the main engine on certificates and cost in every year", () => {
    for (const r of position(0)) {
      const e = cbamCostPerTonne({ year: r.year, mode: "actual", defaultValue: 4.28, actual: 2.2, benchmark: 1.37, price: priceIn(r.year, PRICE_2026, 0.03) });
      expect(r.owed).toBeCloseTo(100_000 * e.certificates, 6);
      expect(r.cost).toBeCloseTo(100_000 * e.net, 4);
    }
  });

  it("splits what is owed into hedged and open", () => {
    for (const y of [2027, 2028, 2029]) {
      const r = row(0.4, y);
      expect(r.hedged).toBeCloseTo(0.4 * r.owed, 6);
      expect(r.hedged + r.open).toBeCloseTo(r.owed, 6);
    }
  });

  it("has no price risk in 2026, hedged or not", () => {
    expect(DESK_YEARS[0]).toBe(2026);
    for (const c of [0, 0.5, 1]) { expect(row(c, 2026).open).toBe(0); expect(row(c, 2026).hedged).toBe(0); }
    expect(row(0, 2026).cost).toBeGreaterThan(0);
  });

  it("is never negative: a mill below the free allocation owes nothing, and cover stays between 0 and 100%", () => {
    expect(owed(2026, 100_000, 1)).toBe(0);
    expect(holding("agreed", 100_000, 1)).toBe(0);
    expect(row(1.5, 2027).open).toBe(0);
    expect(row(-1, 2027).hedged).toBe(0);
  });
});

describe("10-day value at risk", () => {
  it("is zero when every open year is fully hedged", () => {
    expect(valueAtRisk(atRisk(1))).toBe(0);
  });

  it("doubles from 10 to 40 days", () => {
    expect(valueAtRisk(atRisk(0.3), 40)).toBeCloseTo(2 * valueAtRisk(atRisk(0.3)), 6);
  });

  it("is 1.645 standard deviations of the open value at the model's one volatility", () => {
    const open = position(0).filter((r) => r.year > 2026).reduce((s, r) => s + r.owed * r.price, 0);
    expect(atRisk(0)).toBeCloseTo(open, 4);
    expect(valueAtRisk(atRisk(0))).toBeCloseTo(1.6449 * DEFAULT_RISK.sigma * Math.sqrt(10 / 252) * open, 0);
  });

  it("stress is the 29% price fall of early 2026", () => expect(STRESS).toBe(0.29));
});

describe("2027 quarter-end holding", () => {
  it("asks for 148,925 certificates under the law in force", () => expect(holding("force")).toBeCloseTo(148_925, 6));
  it("asks for 44,925 under the agreed amendment", () => expect(holding("agreed")).toBeCloseTo(44_925, 6));
  it("grows with the tonnes imported since 1 January", () => expect(holding("force", 25_000)).toBeCloseTo(148_925 / 4, 6));
  it("lets a mill dirtier than the default stay on the default: the amendment says may, not must", () => {
    expect(holding("agreed", 100_000, 5)).toBeCloseTo(holding("force"), 6);
  });
});

describe("explain", () => {
  it("splits the change into four effects that add up exactly", () => {
    const from = { year: 2027, ...BOOK }, to = { year: 2028, tonnes: 110_000, intensity: 2 };
    const x = explain(from, to);
    const cost = (l: typeof from) => owed(l.year, l.tonnes, l.intensity) * priceIn(l.year, PRICE_2026, 0.03);
    expect(x.price + x.volume + x.intensity + x.policy).toBeCloseTo(cost(to) - cost(from), 4);
    expect(x.price).toBeCloseTo(89_850 * 3, 4);
    expect(x.volume).toBeGreaterThan(0);
    expect(x.intensity).toBeLessThan(0);
    expect(x.policy).toBeCloseTo(110_000 * 0.05 * 1.37 * 89.6, 4);
  });
});

describe("limit check", () => {
  it("finds the cover that puts value at risk exactly on the limit", () => {
    const c = coverForLimit(1_000_000);
    expect(valueAtRisk(atRisk(c))).toBeCloseTo(1_000_000, 2);
  });
  it("needs no hedge under a loose limit and a full hedge under a zero limit", () => {
    expect(coverForLimit(1e9)).toBe(0); expect(coverForLimit(0)).toBe(1);
  });
});

describe("hedge value", () => {
  it("is zero with no hedge, and zero in a year locked at the model price", () => {
    expect(hedgeValue(0, 80).every((r) => r.value === 0)).toBe(true);
    expect(hedgeValue(1, deskPrice(2028)).find((r) => r.year === 2028)!.value).toBe(0);
  });
  it("gains when the market is above the locked price and never includes 2026", () => {
    const h = hedgeValue(0.5, 80);
    expect(h.map((r) => r.year)).toEqual([2027, 2028, 2029]);
    expect(h[0].value).toBeCloseTo(0.5 * 89_850 * (deskPrice(2027) - 80), 4);
  });
});

describe("rupees", () => {
  it("converts €1m at ₹100 into ₹10 crore", () => expect(crore(1e6, 100)).toBe(10));
  it("stresses against a rate above today's", () => expect(INR_HIGH_2026).toBeGreaterThan(FX.inr));
});

describe("2027 cash calendar", () => {
  for (const rule of ["force", "agreed"] as const) it(`adds up to the 2026 bill plus the ${rule} holding`, () => {
    const c = cashCalendar(rule), sum = (k: "for26" | "for27" | "cost26" | "cost27") => c.reduce((s, r) => s + r[k], 0);
    expect(sum("for26")).toBeCloseTo(owed(2026), 6);
    expect(sum("for27")).toBeCloseTo(holding(rule), 6);
    expect(sum("cost26")).toBeCloseTo(owed(2026) * deskPrice(2026), 2);
    expect(sum("cost27")).toBeCloseTo(holding(rule) * deskPrice(2027), 2);
  });
});

describe("certificate lifecycle", () => {
  const at = (id: string, y: 2026 | 2027) => LIFECYCLE.find((s) => s.id === id)!.d[y][0];
  it("follows Arts. 22 to 24 of the regulation", () => {
    expect([at("surrender", 2026), at("refund", 2026), at("cancel", 2026)]).toEqual(["30 September 2027", "By 31 October 2027", "1 November 2027"]);
    expect([at("surrender", 2027), at("refund", 2027), at("cancel", 2027)]).toEqual(["30 September 2028", "By 31 October 2028", "1 November 2029"]);
    expect(at("hold", 2026)).toBe("Not required");
  });
});
