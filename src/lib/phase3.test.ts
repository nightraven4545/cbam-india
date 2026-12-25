import { describe, expect, it } from "vitest";
import { DOWNSTREAM, FX, PRODUCERS, LEVERS } from "./data";
import { DEFAULT_SCENARIO as S, leverEconomics, optimiseAllocation, producerCost } from "./model";
import { carbonPriceDesign, clusterExposure, downstreamCostPerUnit, downstreamRows } from "./policy";
import { DEFAULT_H2, h2Option, projectValue } from "./options";
import { priceIn } from "./cbam";
import { DEFAULT_RISK } from "./risk";

const tata = PRODUCERS.find((p) => p.id === "tata")!;
const ultra = PRODUCERS.find((p) => p.id === "ultratech")!;

describe("India's three carbon-price designs", () => {
  const sum = (d: "exportLevy" | "ccts" | "allOutput", price: number) => carbonPriceDesign(d, price).reduce((a, r) => ({ paid: a.paid + r.paid, credited: a.credited + r.credited }), { paid: 0, credited: 0 });
  it("an export-only levy costs exporters money and earns no credit (recital 13)", () => {
    const r = sum("exportLevy", 20);
    expect(r.paid).toBeGreaterThan(0);
    expect(r.credited).toBe(0);
  });
  it("CCTS credits nothing for steel in 2026: its targets are still a draft", () => {
    const rows = carbonPriceDesign("ccts", 10);
    expect(rows[0]).toMatchObject({ year: 2026, paid: 0, credited: 0 });
    expect(rows[1].credited).toBeGreaterThan(0);
  });
  it("€20/t on all output costs about €7.2bn a year and credits a small fraction of it", () => {
    const y = carbonPriceDesign("allOutput", 20)[1];
    expect(y.paid / 1e9).toBeCloseTo(7.17, 2);
    expect(y.credited / y.paid).toBeLessThan(0.03);
  });
});

describe("trade allocation", () => {
  const brute = (p: typeof tata, cap: number, prem: number) => {
    // enumerate allocations in 0.5 Mt steps
    const r = optimiseAllocation(p, S, { euCap: cap, euPremium: prem });
    const pl = r.plants;
    let best = 0;
    const rec = (i: number, left: number, acc: number) => {
      if (i === pl.length) { best = Math.max(best, acc); return; }
      for (let x = 0; x <= Math.min(left, pl[i].capacity) + 1e-9; x += 0.5) rec(i + 1, left - x, acc + x * 1e6 * pl[i].netPremium);
    };
    rec(0, cap, 0);
    return { best, got: r.valueOptimised, r };
  };
  it("greedy matches brute force and respects the cap", () => {
    const { best, got, r } = brute(tata, 1.5, 60);
    expect(got).toBeCloseTo(best, 0);
    expect(r.optimised.reduce((a, x) => a + x.eu, 0)).toBeLessThanOrEqual(1.5 + 1e-9);
    expect(r.valueOptimised).toBeGreaterThanOrEqual(r.valueProrata);
  });
  it("sends nothing to the EU when the premium cannot cover CBAM", () => {
    const r = optimiseAllocation(tata, { ...S, passThrough: 1, year: 2034 }, { euCap: 2, euPremium: 0 });
    expect(r.optimised.every((x) => x.eu === 0)).toBe(true);
  });
});

describe("H2 real option", () => {
  it("option value ≥ max(0, invest-now NPV)", () => {
    const r = h2Option(S, DEFAULT_H2);
    expect(r.optionValue).toBeGreaterThanOrEqual(Math.max(0, r.npvNow) - 1e-9);
  });
  it("the break-even certificate price makes the project worth exactly zero", () => {
    const r = h2Option(S, DEFAULT_H2), last = r.breakEven[r.breakEven.length - 1];
    expect(last.year).toBe(2034);
    expect(projectValue(2034, last.price!, S, DEFAULT_H2)).toBeCloseTo(0, 6);
    expect(last.price).toBeGreaterThan(115);
    expect(last.price).toBeLessThan(135);
  });
  it("has no break-even price when a higher carbon price adds nothing to the exporter", () => {
    for (const b of h2Option({ ...S, passThrough: 0 }, DEFAULT_H2).breakEven) expect(b.price).toBeNull();
  });
  it("never needs a price below zero: a premium that covers the cost alone pays at any carbon price", () => {
    for (const passThrough of [0, 0.5]) for (const b of h2Option({ ...S, passThrough }, { ...DEFAULT_H2, greenPremium: 300 }).breakEven) expect(b.price).toBe(0);
  });
  it("uses the same 30% volatility as the Monte Carlo", () => {
    expect(DEFAULT_H2.sigma).toBe(DEFAULT_RISK.sigma);
  });
  it("with ~zero volatility equals the best discounted deterministic start", () => {
    const o = { ...DEFAULT_H2, sigma: 1e-9, greenPremium: 300 };
    const s = { ...S, growth: 0 };
    let best = 0;
    for (let y = 2026; y <= 2034; y++) best = Math.max(best, projectValue(y, priceIn(y, s.basePrice, s.growth), s, o) / Math.pow(1 + o.discount, y - 2026));
    expect(h2Option(s, o).optionValue).toBeCloseTo(best, 3);
  });
});

describe("cement", () => {
  it("charges indirect emissions by law for actuals but not on top of defaults", () => {
    const a = producerCost(ultra, S, "actual"), d = producerCost(ultra, S, "default");
    expect(a.applied).toBeCloseTo(ultra.actualDirect.value + ultra.indirect.value, 9);
    expect(d.applied).toBeCloseTo(1.48 * 1.1, 9);
  });
  it("a renewable PPA is CBAM-relevant for cement without any stress toggle", () => {
    const re = LEVERS.find((l) => l.id === "cre")!;
    expect(leverEconomics(ultra, re, S, { dedicatedEU: true, cctsPrice: 0, greenPremium: 0, discount: 0.1 }).cbamRelevant).toBe(true);
    expect(producerCost(tata, S, "actual").applied).toBeCloseTo(tata.actualDirect.value, 9);
  });
});

describe("exchange rates and downstream goods", () => {
  it("rupee and dollar margins convert at the FY26 average rate", () => {
    const eb = (id: string) => PRODUCERS.find((p) => p.id === id)!.ebitdaEUR.value;
    expect(eb("jsw")).toBeCloseTo(10080 / FX.fy26.inr, 0);
    expect(eb("hindalco")).toBeCloseTo(1583 / FX.fy26.usd, 0);
    expect(eb("vedanta")).toBeCloseTo(1154 / FX.fy26.usd, 0);
  });
  it("CBAM as a share of import value uses euros on both sides", () => {
    const pipe = downstreamRows(2028, true).find((r) => r.hs === "7306")!;
    expect(pipe.pctValue).toBeCloseTo(pipe.df / (pipe.eurM * 1e6), 12);
    expect(pipe.df).toBeCloseTo(pipe.kt * 1e3 * (pipe.defaultValue * 1.3 - 0.9 * pipe.bench) * 89.6, -3);
  });
  it("each heading uses its own official default, and the list follows the agreed annex", () => {
    const hs = DOWNSTREAM.map((d) => d.hs);
    for (const out of ["8481", "7315"]) expect(hs).not.toContain(out);
    for (const inn of ["7323", "7325", "8503", "8504"]) expect(hs).toContain(inn);
    expect(DOWNSTREAM.find((d) => d.hs === "7308")!.defaultValue).toBe(5.93);
  });
});

describe("policy page helpers", () => {
  it("cluster exposure conserves the total defaults cost", () => {
    const rows = downstreamRows(2028, true);
    const total = rows.reduce((a, r) => a + r.df, 0);
    const cl = clusterExposure(rows);
    expect(cl.reduce((a, c) => a + c.inScope + c.agreed, 0)).toBeCloseTo(total, 3);
    cl.slice(1).forEach((c, i) => expect(c.inScope + c.agreed).toBeLessThanOrEqual(cl[i].inScope + cl[i].agreed));
  });
  it("agreed headings cost nothing unless the extension is adopted", () => {
    expect(downstreamRows(2030, false).filter((r) => r.status === "agreed").every((r) => r.df === 0)).toBe(true);
  });
  it("downstream cost scales linearly with metal content", () => {
    expect(downstreamCostPerUnit(10, 0.8, 1, 80)).toBeCloseTo(2 * downstreamCostPerUnit(10, 0.4, 1, 80), 9);
  });
});
