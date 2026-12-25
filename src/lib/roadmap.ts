// What one tonne of flat steel pays, from default values down to what is left after each move.
// Averages of the five steel mills, weighted by their estimated EU volume. Per tonne only: no producer discloses its EU sales,
// so a five-mill total would be a second, weaker headline. The total is in india.ts.
import { PRICE_2026, YEARS } from "./cbam";
import { PRODUCERS } from "./data";
import { DEFAULT_SCENARIO, producerCost, type Scenario } from "./model";

export interface Moves { efficiency: number; scrapBio: number }
export const DEFAULT_MOVES: Moves = { efficiency: 0.2, scrapBio: 0.25 };

const STEEL = PRODUCERS.filter((p) => p.sector === "steel");
const VOL = STEEL.reduce((a, p) => a + p.euVolume.value, 0);
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

// € per tonne by year: on defaults, verified, and verified after each lever.
export function flatPath(s: Scenario = DEFAULT_SCENARIO, m: Moves = DEFAULT_MOVES) {
  return YEARS.map((year) => {
    const avg = (cut: number | null) => STEEL.reduce((a, p) => a + producerCost(p, s, cut === null ? "default" : "actual", { year, direct: cut === null ? undefined : Math.max(0, p.actualDirect.value - cut) }).net * p.euVolume.value, 0) / VOL;
    const eff = year >= 2027 ? m.efficiency : 0, scrap = year >= 2028 ? m.scrapBio : 0;
    return { year, defaults: avg(null), verified: avg(0), efficient: avg(eff), after: avg(eff + scrap) };
  });
}

// Simple 2026–34 average, € per tonne; moves applied in sequence, so nothing is counted twice.
export function valueAtStake(s: Scenario = DEFAULT_SCENARIO, m: Moves = DEFAULT_MOVES) {
  const y = flatPath(s, m);
  const [d, v, e, a] = [mean(y.map((r) => r.defaults)), mean(y.map((r) => r.verified)), mean(y.map((r) => r.efficient)), mean(y.map((r) => r.after))];
  return {
    onDefaults: d, verified: v, residual: a,
    steps: [
      { label: "On EU default values", value: d, total: true },
      { label: "Verify emissions", value: v - d },
      { label: "Efficiency stack", value: e - v },
      { label: "Scrap + biochar", value: a - e },
      { label: "Left to pay", value: a, total: true },
    ],
  };
}

// The most that serving Europe from each company's cleanest separate site could save, € 2026–34. Conditional: the agreed CBAM
// amendment treats this as "harmful resource shuffling" (Art. 6c), and within one site emissions are averaged by law.
export function routingMax(s: Scenario = DEFAULT_SCENARIO) {
  return STEEL.reduce((sum, p) => {
    const best = Math.min(p.actualDirect.value, ...(p.plants ?? []).map((x) => x.intensity));
    return sum + YEARS.reduce((a, year) => a + producerCost(p, s, "actual", { year }).net - producerCost(p, s, "actual", { year, direct: best }).net, 0) * p.euVolume.value * 1e6;
  }, 0);
}

export const ETS_PRICES = [
  { year: 2018, price: 15.8 }, { year: 2019, price: 24.8 }, { year: 2020, price: 24.8 }, { year: 2021, price: 53.5 },
  { year: 2022, price: 80.9 }, { year: 2023, price: 83.5 }, { year: 2024, price: 65.0 }, { year: 2025, price: 74.4 },
  { year: 2026, price: PRICE_2026 },
];
