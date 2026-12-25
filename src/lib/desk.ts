// Carbon Desk: the certificate position of one example mill, its price risk, and the 2027 quarter-end holding rule.
// Certificates, prices and volatility all come from the main engine, so this page cannot disagree with it.
import { cbamCostPerTonne, priceIn } from "./cbam";
import { PRODUCTS } from "./data";
import { DEFAULT_SCENARIO as S } from "./model";
import { DEFAULT_RISK } from "./risk";

const COIL = PRODUCTS.steel, DEFAULT = COIL.defaultValue.value, BENCHMARK = COIL.benchmarks[0].value; // India's route

// An example mill, not a real one: tonnes a year to the EU, verified tCO2e per tonne.
export const BOOK = { tonnes: 100_000, intensity: 2.2 };
export const DESK_YEARS = [2026, 2027, 2028, 2029]; // 2029 is the last year with a futures price
export const deskPrice = (year: number) => priceIn(year, S.basePrice, S.growth);

// Certificates owed on verified data, free allocation already taken off.
export const owed = (year: number, tonnes = BOOK.tonnes, intensity = BOOK.intensity) =>
  tonnes * cbamCostPerTonne({ year, mode: "actual", defaultValue: DEFAULT, actual: intensity, benchmark: BENCHMARK, price: deskPrice(year) }).certificates;

// 2026 prices are set by the quarter of import (Reg. (EU) 2023/956 Art. 21(1a)), so nothing is open and there is nothing to hedge.
export function position(cover: number) {
  const c = Math.min(1, Math.max(0, cover));
  return DESK_YEARS.map((year) => {
    const o = owed(year), price = deskPrice(year), fixed = year === 2026;
    return { year, price, fixed, owed: o, cost: o * price, hedged: fixed ? 0 : c * o, open: fixed ? 0 : (1 - c) * o };
  });
}

// € value of the open certificates. All years are assumed to move together.
export const atRisk = (cover: number) => position(cover).reduce((s, r) => s + r.open * r.price, 0);

// One-factor parametric VaR, 95% one-sided, zero drift.
// ponytail: one volatility for every year; use a term structure once weekly certificate prices exist (from January 2027).
const Z95 = 1.6449;
export const valueAtRisk = (exposure: number, days = 10) => Z95 * DEFAULT_RISK.sigma * Math.sqrt(days / 252) * exposure;
export const STRESS = 0.29; // allowance spot price, January peak to March trough 2026 (ESMA)

// Art. 22(2): at each 2027 quarter-end hold 50% of the certificates for goods imported since 1 January.
// force: on default values without the mark-up. agreed (Council doc. 16912/26, Art. 1(13)): importers "may" use 2026 actual data instead.
export type HoldingRule = "force" | "agreed";
export const holding = (rule: HoldingRule, tonnes = BOOK.tonnes, intensity = BOOK.intensity) =>
  0.5 * owed(2027, tonnes, rule === "force" ? DEFAULT : Math.min(DEFAULT, intensity));

// P&L explain: change one driver at a time, in this order, so the four effects add up exactly.
export interface Leg { year: number; tonnes: number; intensity: number }
export function explain(a: Leg, b: Leg) {
  const p0 = deskPrice(a.year), p1 = deskPrice(b.year);
  const q0 = owed(a.year, a.tonnes, a.intensity), q1 = owed(a.year, b.tonnes, a.intensity), q2 = owed(a.year, b.tonnes, b.intensity), q3 = owed(b.year, b.tonnes, b.intensity);
  return { from: q0 * p0, price: q0 * (p1 - p0), volume: (q1 - q0) * p1, intensity: (q2 - q1) * p1, policy: (q3 - q2) * p1, to: q3 * p1 };
}
