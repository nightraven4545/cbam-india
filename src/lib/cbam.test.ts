import { describe, expect, it } from "vitest";
import { PRICE_2026, cbamCostPerTonne, cbamFactor, irr, npv, paybackYears, priceIn } from "./cbam";
import { PRODUCERS, LEVERS } from "./data";
import { DEFAULT_SCENARIO, leverEconomics, producerCost, producerSummary } from "./model";

describe("CBAM rules", () => {
  it("reproduces the Commission example: 1.2 embedded, benchmark 1.0, 2026 → 0.225 t", () => {
    const r = cbamCostPerTonne({ year: 2026, mode: "actual", defaultValue: 0, actual: 1.2, benchmark: 1.0, price: 1 });
    expect(r.certificates).toBeCloseTo(0.225, 6);
  });

  it("India HR flat steel on defaults in 2026 at €82.32 = €277.60/t (cbamguide worked example)", () => {
    const r = cbamCostPerTonne({ year: 2026, mode: "default", defaultValue: 4.28, actual: 0, benchmark: 1.37, price: 82.32 });
    expect(r.applied).toBeCloseTo(4.708, 6);
    expect(r.certificates).toBeCloseTo(3.37225, 5);
    expect(r.net).toBeCloseTo(277.6, 1);
  });

  it("2030 default cost at a constant price = €399.95/t", () => {
    const r = cbamCostPerTonne({ year: 2030, mode: "default", defaultValue: 4.28, actual: 0, benchmark: 1.37, price: 82.32 });
    expect(r.net).toBeCloseTo(399.95, 1);
  });

  it("never charges below zero, and caps the origin credit at gross", () => {
    expect(cbamCostPerTonne({ year: 2026, mode: "actual", defaultValue: 0, actual: 0.5, benchmark: 1.37, price: 80 }).net).toBe(0);
    const r = cbamCostPerTonne({ year: 2026, mode: "actual", defaultValue: 0, actual: 2, benchmark: 1.37, price: 80, originCarbonPrice: 500 });
    expect(r.net).toBe(0);
  });

  it("Article 9 credits the price paid on all embedded emissions, not only on the chargeable part (Reg. (EU) 2026/2498 Art. 7)", () => {
    const base = { year: 2026, defaultValue: 4.28, actual: 2.5, benchmark: 1.37, price: 80, originCarbonPrice: 20 };
    expect(cbamCostPerTonne({ ...base, mode: "actual" }).originCredit).toBeCloseTo(50, 9);
    expect(cbamCostPerTonne({ ...base, mode: "default" }).originCredit).toBe(0); // no Commission default carbon price for India yet
  });

  it("COM(2026) 616 reintroduces 15% of phased-out allocation from 2028 only", () => {
    expect(cbamFactor(2027, "proposal")).toBe(0.95);
    expect(cbamFactor(2028, "proposal")).toBeCloseTo(0.915, 6);
    expect(cbamFactor(2034, "proposal")).toBeCloseTo(0.15, 6);
    expect(cbamFactor(2034, "law")).toBe(0);
  });
});

describe("price path", () => {
  it("2026 is the average of the four quarterly prices, 2027–29 the ECB futures path, then the growth rate", () => {
    expect(PRICE_2026).toBe(79.61);
    expect([2026, 2027, 2028, 2029].map((y) => priceIn(y, PRICE_2026, 0.03))).toEqual([79.61, 86.6, 89.6, 92.9]);
    expect(priceIn(2030, PRICE_2026, 0.03)).toBeCloseTo(92.9 * 1.03, 9);
    expect(priceIn(2034, PRICE_2026, 0)).toBeCloseTo(92.9, 9);
  });
  it("a different 2026 price shifts the whole path in proportion", () => {
    expect(priceIn(2028, PRICE_2026 * 1.1, 0.03)).toBeCloseTo(89.6 * 1.1, 9);
  });
});

describe("finance helpers", () => {
  it("irr / npv / payback agree on a simple project", () => {
    const flows = [-100, 30, 30, 30, 30, 30];
    const r = irr(flows)!;
    expect(npv(r, flows)).toBeCloseTo(0, 6);
    expect(r).toBeCloseTo(0.1524, 3);
    expect(paybackYears(flows)).toBeCloseTo(3.333, 2);
    expect(irr([-1, -1])).toBeNull();
  });
});

describe("model", () => {
  it("on defaults every steel mill pays the same: India's assigned route sets the benchmark, not the mill's own", () => {
    for (const p of PRODUCERS.filter((x) => x.sector === "steel")) expect(producerCost(p, DEFAULT_SCENARIO, "default", { year: 2026, price: 82.32 }).net, p.name).toBeCloseTo(277.6, 1);
  });

  it("no steelmaker sends the EU more than it exports in total (company reports, FY26)", () => {
    const totalExports: Record<string, number> = { jsw: 2.8, tata: 2.04, jspl: 0.59, sail: 0.29 };
    for (const [id, cap] of Object.entries(totalExports)) expect(PRODUCERS.find((p) => p.id === id)!.euVolume.value, id).toBeLessThanOrEqual(cap);
    expect(PRODUCERS.some((p) => p.id === "nalco")).toBe(false); // sold about 0.013 Mt abroad in FY26, so it has no EU exposure to model
  });
  it("plant intensities are the draft CCTS baselines × 0.85, and Hazira is one site with one average", () => {
    const baseline: Record<string, number> = { Vijayanagar: 2.6178, Dolvi: 2.7222, "BPSL Sambalpur": 3.6421, Jamshedpur: 2.363, Kalinganagar: 2.4891, Meramandali: 2.8399, Angul: 3.1376, Raigarh: 3.2231, Bhilai: 3.1487, Bokaro: 3.2056, Rourkela: 2.9509 };
    const plants = PRODUCERS.flatMap((p) => p.plants ?? []);
    for (const [n, b] of Object.entries(baseline)) expect(plants.find((x) => x.name === n)!.intensity, n).toBeCloseTo(b * 0.85, 2);
    expect(plants.filter((x) => x.name.startsWith("Hazira"))).toHaveLength(1);
  });
  it("2034 verified cost at a flat €80 is about €180/t, near Sandbag's €184 (checks average intensity only)", () => {
    const steel = PRODUCERS.filter((p) => p.sector === "steel"), vol = steel.reduce((a, p) => a + p.euVolume.value, 0);
    const avg = steel.reduce((a, p) => a + producerCost(p, DEFAULT_SCENARIO, "actual", { year: 2034, price: 80 }).net * p.euVolume.value, 0) / vol;
    expect(avg).toBeGreaterThan(175);
    expect(avg).toBeLessThan(188);
  });

  it("verified data always costs no more than defaults for every producer", () => {
    for (const p of PRODUCERS) {
      const s = producerSummary(p, DEFAULT_SCENARIO);
      expect(s.act.net).toBeLessThanOrEqual(s.def.net);
      expect(s.verificationValue).toBeGreaterThanOrEqual(0);
    }
  });

  it("a renewable PPA earns no steel CBAM saving (Annex II: direct only)", () => {
    const re = LEVERS.find((l) => l.id === "re")!;
    const e = leverEconomics(PRODUCERS[0], re, DEFAULT_SCENARIO, { dedicatedEU: true, cctsPrice: 0, greenPremium: 0, discount: 0.1 });
    expect(e.cbamRelevant).toBe(false);
    expect(e.flows.slice(1).every((f) => f === 3)).toBe(true); // only the OPEX saving
  });
});
