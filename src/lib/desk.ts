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

// Limit check: the smallest hedge cover that keeps the 10-day value at risk inside a limit.
export const coverForLimit = (limit: number) => Math.min(1, Math.max(0, 1 - limit / valueAtRisk(atRisk(0))));

// What the hedge is worth: hedged certificates × (model price − locked price), by year. Undiscounted, before fees.
export const hedgeValue = (cover: number, locked: number) =>
  position(cover).filter((r) => !r.fixed).map((r) => ({ year: r.year, price: r.price, hedged: r.hedged, value: r.hedged * (r.price - locked) }));

// Rupee side of the open euro amount. The stress is the euro's 2026 high against today's rate (ECB daily reference rates).
export const INR_HIGH_2026 = 112.317;
export const crore = (eur: number, rate: number) => (eur * rate) / 1e7;

// Cash an importer needs in 2027 if it buys as late as the law allows: the 2026 certificates by 30 September, and at each quarter-end
// enough 2027 certificates to pass the 50% test. Even shipments of the example book in both years; 2027 certificates at the model's 2027 price.
export function cashCalendar(rule: HoldingRule) {
  const step = holding(rule) / 4, p27 = deskPrice(2027), c26 = position(0)[0];
  return ["31 March", "30 June", "30 September", "31 December"].map((date, i) => {
    const for26 = i === 2 ? c26.owed : 0;
    return { date, for26, for27: step, cost26: i === 2 ? c26.cost : 0, cost27: step * p27 };
  });
}

// One certificate from purchase to cancellation. Reg. (EU) 2023/956 Arts. 21 to 24, consolidated text of 20 October 2025.
export type ImportYear = 2026 | 2027;
export const LIFECYCLE: { id: "land" | "price" | "hold" | "surrender" | "refund" | "cancel"; t: string; art: string; d: Record<ImportYear, [string, string]> }[] = [
  { id: "land", t: "Steel lands", art: "Art. 4", d: { 2026: ["During 2026", "Only an authorised importer may bring in more than 50 t a year"], 2027: ["During 2027", "Only an authorised importer may bring in more than 50 t a year"] } },
  { id: "price", t: "Price is set", art: "Art. 21", d: { 2026: ["By quarter of import", "Already fixed. Buy from 1 February 2027"], 2027: ["By week of purchase", "Moves every week, so it can be hedged"] } },
  { id: "hold", t: "Hold half", art: "Art. 22(2)", d: { 2026: ["Not required", "The test starts with 2027 imports"], 2027: ["Each quarter-end", "Certificates for 50% of emissions since 1 January"] } },
  { id: "surrender", t: "Surrender", art: "Art. 22(1)", d: { 2026: ["30 September 2027", "File the declaration and hand certificates in"], 2027: ["30 September 2028", "File the declaration and hand certificates in"] } },
  { id: "refund", t: "Sell back extras", art: "Art. 23", d: { 2026: ["By 31 October 2027", "At the price paid. This is the only chance"], 2027: ["By 31 October 2028", "At the price paid, up to what the 50% rule made you buy"] } },
  { id: "cancel", t: "Extras are cancelled", art: "Art. 24", d: { 2026: ["1 November 2027", "No compensation"], 2027: ["1 November 2029", "No compensation, for certificates bought in 2027"] } },
];
