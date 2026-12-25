// CBAM definitive-period cost engine. Every rule constant lives here, with its legal source.
// Liability per tonne = max(0, E_applied − F_t × CSCF_t × B); cost = liability × P − origin carbon price credit.

export const YEARS = [2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034] as const;

// CBAM factor F_t: share of the EU benchmark still freely allocated.
// Source: Directive 2003/87/EC Art. 10a(1a) (as amended by Directive (EU) 2023/959); Reg. (EU) 2023/956 Art. 31.
const CBAM_FACTOR_LAW: Record<number, number> = {
  2026: 0.975, 2027: 0.95, 2028: 0.9, 2029: 0.775, 2030: 0.515,
  2031: 0.39, 2032: 0.265, 2033: 0.14,
};

export type Regime = "law" | "proposal";

// Proposal COM(2026) 616 (17 Jul 2026): 15% of the allocation phased out by the CBAM factor is reintroduced from 2028.
// Not law; shown as a toggle.
export function cbamFactor(year: number, regime: Regime = "law"): number {
  const f = CBAM_FACTOR_LAW[year] ?? (year < 2026 ? 1 : 0);
  return regime === "proposal" && year >= 2028 ? f + 0.15 * (1 - f) : f;
}

// Mark-up on default values for steel, aluminium, cement, hydrogen.
// Source: Implementing Reg. (EU) 2025/2621 (as replaced by (EU) 2026/1740).
export function defaultMarkup(year: number): number {
  return year <= 2026 ? 0.1 : year === 2027 ? 0.2 : 0.3;
}

// Quarterly CBAM certificate prices, €/tCO2e (European Commission, DG TAXUD).
// Q4 is provisional: the EEX reference price, recomputed from 48 auctions. The Commission publishes the official figure on 4 Jan 2027.
export const CERT_PRICES_2026 = { Q1: 75.36, Q2: 75.28, Q3: 82.32, Q4: 85.49 } as const;
// Yearly reference price: the average of the year's published prices, to the cent (Reg. (EU) 2026/2498 Art. 7(3)).
export const PRICE_2026 = Math.round((Object.values(CERT_PRICES_2026).reduce((a, b) => a + b, 0) / 4) * 100) / 100;
// Annual averages from EEX allowance futures at 27 Nov 2026, as used in the ECB staff projections of December 2026.
export const FUTURES_PATH: Record<number, number> = { 2027: 86.6, 2028: 89.6, 2029: 92.9 };
// Published 2027 forecasts, €/t: ING 88, Reuters poll 89.13, Montel four-firm range 90–103 (highest: BloombergNEF).
export const ANALYSTS_2027 = { low: 88, high: 103 };
// The one-line price basis printed under exhibits.
export const PRICE_BASIS = `€${PRICE_2026} in 2026 (average of four quarters, Q4 provisional), EEX futures to 2029, then +3% a year`;

export type Mode = "default" | "actual";

export interface CostInput {
  year: number;
  mode: Mode;
  defaultValue: number; // tCO2e/t, Commission default for country × CN code
  actual: number; // tCO2e/t, verified installation-level embedded emissions (CBAM boundary)
  benchmark: number; // tCO2e/t, CBAM benchmark for the product (route-weighted)
  price: number; // €/tCO2e certificate price
  originCarbonPrice?: number; // €/tCO2e effectively paid in India on all output (Art. 9 deduction)
  regime?: Regime;
  indirect?: number; // tCO2e/t added on top (stress test: indirect emissions brought into scope)
}

export interface CostResult {
  applied: number;
  freeAllocation: number;
  certificates: number; // per tonne of product
  gross: number; // € per tonne before origin credit
  originCredit: number;
  net: number; // € per tonne, legal liability of the EU importer
}

export function cbamCostPerTonne(i: CostInput): CostResult {
  const applied = (i.mode === "default" ? i.defaultValue * (1 + defaultMarkup(i.year)) : i.actual) + (i.indirect ?? 0);
  const freeAllocation = cbamFactor(i.year, i.regime) * i.benchmark; // CSCF = 1 for 2026
  const certificates = Math.max(0, applied - freeAllocation);
  const gross = certificates * i.price;
  // Reg. (EU) 2026/2498 Art. 7: credit = price paid × embedded emissions, valued at the year's average certificate price.
  // Goods on default values may use only a Commission default carbon price; none exists for India yet, so they get zero.
  // The cap at gross cost is our modelling choice, not a rule in the act.
  const originCredit = i.mode === "default" ? 0 : Math.min(gross, (i.originCarbonPrice ?? 0) * applied);
  return { applied, freeAllocation, certificates, gross, originCredit, net: gross - originCredit };
}

// Certificate price in a year: `base` in 2026, then the futures path to 2029 moved in proportion to `base`, then `growth` a year.
export function priceIn(year: number, base: number, growth: number): number {
  const path = FUTURES_PATH[Math.min(year, 2029)];
  return path === undefined ? base : path * (base / PRICE_2026) * Math.pow(1 + growth, Math.max(0, year - 2029));
}

export function npv(rate: number, flows: number[]): number {
  return flows.reduce((s, cf, t) => s + cf / Math.pow(1 + rate, t), 0);
}

// IRR by bisection; null when the flows never change sign (no meaningful IRR).
export function irr(flows: number[]): number | null {
  let lo = -0.99, hi = 2;
  if (npv(lo, flows) * npv(hi, flows) > 0) return null;
  for (let k = 0; k < 200; k++) {
    const mid = (lo + hi) / 2;
    if (npv(lo, flows) * npv(mid, flows) <= 0) hi = mid;
    else lo = mid;
  }
  return (lo + hi) / 2;
}

export function paybackYears(flows: number[]): number | null {
  let cum = 0;
  for (let t = 0; t < flows.length; t++) {
    const prev = cum;
    cum += flows[t];
    if (t > 0 && cum >= 0) return t - 1 + (flows[t] ? -prev / flows[t] : 0);
  }
  return null;
}
