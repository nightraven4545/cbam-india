// Real option to build a green H2-DRI line any year 2026–2034 (American-style), on a binomial carbon-price lattice.
// The project's value at exercise uses the then-current price growing at g, and an H2 cost that falls each year.
// The right to build is assumed to lapse in 2034.
import { cbamCostPerTonne, priceIn } from "./cbam";
import type { Scenario } from "./model";
import { DEFAULT_RISK } from "./risk";

export interface H2Opts {
  sigma: number; // annual carbon-price volatility
  discount: number;
  h2Decline: number; // annual fall in green H2 cost
  capex: number; // € / t capacity
  baseOpex: number; // € / t extra OPEX at today's H2 cost (scales with H2 cost)
  abatement: number; // tCO2 / t direct cut
  intensity: number; // current direct intensity of the displaced route
  benchmark: number;
  benchAfter: number; // DRI-EAF benchmark once the line runs
  life: number;
  greenPremium: number; // € / t product on EU sales
}
export const DEFAULT_H2: H2Opts = { sigma: DEFAULT_RISK.sigma, discount: 0.1, h2Decline: 0.07, capex: 650, baseOpex: 180, abatement: 1.6, intensity: 2.2, benchmark: 1.37, benchAfter: 0.481, life: 25, greenPremium: 0 };

// NPV (at the exercise date) of starting the project in `start` with carbon price `p0` that year. Dedicated EU line.
export function projectValue(start: number, p0: number, s: Scenario, o: H2Opts) {
  let v = -o.capex;
  for (let k = 1; k <= o.life; k++) {
    const y = start + k;
    const price = p0 * Math.pow(1 + s.growth, k);
    const before = cbamCostPerTonne({ year: y, mode: "actual", defaultValue: 0, actual: o.intensity, benchmark: o.benchmark, price, regime: s.regime }).net;
    const after = cbamCostPerTonne({ year: y, mode: "actual", defaultValue: 0, actual: Math.max(0, o.intensity - o.abatement), benchmark: o.benchAfter, price, regime: s.regime }).net;
    const opex = o.baseOpex * Math.pow(1 - o.h2Decline, y - 2026);
    v += ((before - after) * s.passThrough + o.greenPremium - opex) / Math.pow(1 + o.discount, k);
  }
  return v;
}

export function h2Option(s: Scenario, o: H2Opts, first = 2026, last = 2034) {
  const n = last - first;
  const u = Math.exp(Math.max(o.sigma, 1e-9)), d = 1 / u;
  const q = Math.min(1, Math.max(0, (1 - d) / (u - d)));
  const priceAt = (t: number, j: number) => priceIn(first + t, s.basePrice, s.growth) * Math.pow(u, j) * Math.pow(d, t - j);
  let vals = Array.from({ length: n + 1 }, (_, j) => Math.max(0, projectValue(last, priceAt(n, j), s, o)));
  for (let t = n - 1; t >= 0; t--) {
    vals = Array.from({ length: t + 1 }, (_, j) => Math.max(projectValue(first + t, priceAt(t, j), s, o), (q * vals[j + 1] + (1 - q) * vals[j]) / (1 + o.discount)));
  }
  const npvNow = projectValue(first, s.basePrice, s, o);
  return { optionValue: vals[0], npvNow, waitValue: vals[0] - Math.max(0, npvNow), breakEven: Array.from({ length: n + 1 }, (_, t) => ({ year: first + t, price: breakEvenPrice(first + t, s, o) })) };
}

// Certificate price in the start year at which building then is worth exactly zero. The value is linear in the price.
// 0 = pays at any price, because the green premium covers the cost alone. null = no price is high enough, because none of it reaches the exporter.
export function breakEvenPrice(start: number, s: Scenario, o: H2Opts): number | null {
  const at0 = projectValue(start, 0, s, o);
  if (at0 >= 0) return 0;
  const gain = projectValue(start, 1, s, o) - at0;
  return gain > 0 ? -at0 / gain : null;
}
