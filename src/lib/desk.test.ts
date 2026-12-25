import { describe, expect, it } from "vitest";
import { cbamCostPerTonne, PRICE_2026, priceIn } from "./cbam";
import { DEFAULT_RISK } from "./risk";
import { atRisk, BOOK, DESK_YEARS, explain, holding, owed, position, STRESS, valueAtRisk } from "./desk";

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
