import { describe, expect, it } from "vitest";
import { flatPath, routingMax, valueAtStake } from "./roadmap";
import { OCTOBER, bridge } from "./vintage";
import { indiaBill } from "./india";
import { PRODUCERS } from "./data";
import { DEFAULT_SCENARIO, producerCost } from "./model";

describe("value at stake on one tonne", () => {
  const v = valueAtStake();
  it("the moves add up from default values to what is left", () => {
    const deltas = v.steps.filter((s) => !s.total).reduce((a, s) => a + s.value, 0);
    expect(v.onDefaults + deltas).toBeCloseTo(v.residual, 6);
  });
  it("starts at the nine-year average of the legal default cost, the same for every mill", () => {
    const p = PRODUCERS[0], years = flatPath().map((r) => r.year);
    expect(v.onDefaults).toBeCloseTo(years.reduce((a, y) => a + producerCost(p, DEFAULT_SCENARIO, "default", { year: y }).net, 0) / years.length, 6);
  });
  it("every move reduces (or keeps) the cost, and neither routing nor Article 9 is in it", () => {
    expect(v.steps.filter((s) => !s.total).every((s) => s.value <= 1e-6)).toBe(true);
    expect(v.steps.map((s) => s.label).join()).not.toMatch(/Art\. 9|Route/);
  });
  it("routing between separate sites is worth less than the €259m quoted as its ceiling", () => {
    expect(routingMax()).toBeGreaterThan(0);
    expect(routingMax()).toBeLessThan(259e6);
  });
});

describe("what changed since October", () => {
  it("the bridge runs from the published €14.7bn to today's bill with nothing left over", () => {
    const b = bridge();
    expect(b[0].value).toBe(OCTOBER.total);
    expect(b[b.length - 1].value).toBeCloseTo(indiaBill(), 0);
    const deltas = b.filter((s) => !s.total).reduce((a, s) => a + s.value, 0);
    expect(OCTOBER.total + deltas).toBeCloseTo(indiaBill(), 0);
  });
  it("the correction step is the default-route benchmark: about −€0.28bn", () => {
    expect(bridge()[1].value / 1e9).toBeCloseTo(-0.28, 2);
  });
});

import { SOURCES } from "./sources";
import { RULES } from "./timeline";
import { PRODUCERS as P2 } from "./data";
describe("sources", () => {
  it("every tracked rule names its act and links to it", () => {
    for (const r of RULES) { expect(r.act.length).toBeGreaterThan(5); expect(r.url).toMatch(/^https:/); }
    expect(new Set(RULES.map((r) => r.status)).size).toBe(4);
  });
  it("registry ids are unique and every URL is https", () => {
    expect(new Set(SOURCES.map((s) => s.id)).size).toBe(SOURCES.length);
    expect(SOURCES.every((s) => s.url.startsWith("https://"))).toBe(true);
  });
  it("every producer input carries a source and a valid grade", () => {
    for (const p of P2) for (const k of ["production", "euVolume", "actualDirect", "indirect", "ebitdaEUR"] as const) {
      expect(p[k].source.length).toBeGreaterThan(5);
      expect("ABCDE").toContain(p[k].confidence);
    }
  });
});
