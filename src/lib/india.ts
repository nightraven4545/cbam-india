// All Indian steel sold to the EU, by product: the headline bill if every tonne stays on EU default values.
// Volumes and values: Eurostat Comext DS-045409 (EU27 imports from India, CN 8-digit, extracted 25 Dec 2026).
// Defaults: Implementing Reg. (EU) 2026/1740. Benchmarks: Implementing Reg. (EU) 2025/2620, Column B, India's route, [2026–27, 2028–30].
// Quota: Implementing Reg. (EU) 2026/2819, India's own quota [MFN part, FTA part], kt a year.
// Each line is the 2025-volume-weighted average of its 8-digit codes, so the bill equals the code-by-code sum.
import { YEARS, cbamCostPerTonne, cbamFactor, defaultMarkup, priceIn } from "./cbam";
import { DEFAULT_SCENARIO as S } from "./model";

export const GROUPS = ["Coated", "Hot-rolled and plate", "Stainless", "Cold-rolled", "Tubes, long and articles", "Semis, ingots and pig iron"] as const;
export type Group = (typeof GROUPS)[number];
export interface Line {
  id: string; name: string; hs: string; group: Group;
  kt: [number, number, number]; // 2023, 2024, 2025
  eurM: number; // 2025 import value, € m
  defaultValue: number; // tCO2e/t before mark-up
  bench: [number, number];
  quota?: [number, number];
}
export const LINES: Line[] = [
  { id: "hr", name: "Hot-rolled sheet", hs: "7208, 7211, 7225", group: "Hot-rolled and plate", kt: [1063.1, 1171.7, 461.7], eurM: 251.9, defaultValue: 4.296, bench: [1.371, 1.37], quota: [299.2, 298.1] },
  { id: "plate", name: "Plate", hs: "7208, 7225", group: "Hot-rolled and plate", kt: [330.6, 414.9, 348.7], eurM: 219.2, defaultValue: 4.297, bench: [1.371, 1.37], quota: [112.2, 98.6] },
  { id: "cr", name: "Cold-rolled sheet", hs: "7209, 7211", group: "Cold-rolled", kt: [384.1, 431.6, 496.7], eurM: 324.7, defaultValue: 4.284, bench: [1.458, 1.458], quota: [125.6, 144.4] },
  { id: "metal", name: "Metal-coated sheet", hs: "7210, 7212, 7225", group: "Coated", kt: [556.1, 599.7, 471.4], eurM: 352.1, defaultValue: 4.577, bench: [1.512, 1.495], quota: [157.7, 177.5] },
  { id: "organic", name: "Colour-coated sheet", hs: "7210, 7212", group: "Coated", kt: [307.6, 379.8, 311.3], eurM: 285.4, defaultValue: 4.28, bench: [1.491, 1.491], quota: [110.9, 106.4] },
  { id: "tin", name: "Tinplate", hs: "7210", group: "Coated", kt: [40.0, 66.8, 113.0], eurM: 112.0, defaultValue: 4.28, bench: [1.49, 1.49], quota: [14.8, 32.2] },
  { id: "ssbar", name: "Stainless bar", hs: "7222", group: "Stainless", kt: [152.5, 152.2, 191.0], eurM: 482.2, defaultValue: 6.486, bench: [1.25, 1.212], quota: [47.4, 45.1] },
  { id: "sswire", name: "Stainless wire and semis", hs: "7223, 7218", group: "Stainless", kt: [50.6, 54.5, 61.6], eurM: 162.2, defaultValue: 6.481, bench: [1.224, 1.186] },
  { id: "sshr", name: "Stainless hot-rolled", hs: "7219, 7220", group: "Stainless", kt: [28.3, 55.9, 53.9], eurM: 121.7, defaultValue: 6.49, bench: [1.189, 1.151], quota: [10.8, 15.3] },
  { id: "sscr", name: "Stainless cold-rolled", hs: "7219, 7220", group: "Stainless", kt: [21.5, 27.7, 45.9], eurM: 97.5, defaultValue: 6.5, bench: [1.27, 1.23], quota: [14.8, 23.3] },
  { id: "sstube", name: "Stainless seamless tube", hs: "7304", group: "Stainless", kt: [26.2, 25.9, 26.5], eurM: 161.1, defaultValue: 6.49, bench: [1.173, 1.135], quota: [7.9, 7.4] },
  { id: "ssrod", name: "Stainless wire rod", hs: "7221", group: "Stainless", kt: [27.8, 18.5, 23.9], eurM: 61.0, defaultValue: 6.48, bench: [1.225, 1.187], quota: [8.6, 10.2] },
  { id: "ssplate", name: "Stainless plate", hs: "7219", group: "Stainless", kt: [8.1, 7.2, 7.7], eurM: 19.9, defaultValue: 6.49, bench: [1.189, 1.151], quota: [2.2, 3.8] },
  { id: "ingot", name: "Ingots", hs: "7206", group: "Semis, ingots and pig iron", kt: [295.9, 316.1, 279.8], eurM: 163.3, defaultValue: 2.64, bench: [1.288, 1.288] },
  { id: "semi", name: "Semi-finished steel", hs: "7207", group: "Semis, ingots and pig iron", kt: [217.8, 229.7, 266.1], eurM: 113.0, defaultValue: 4.27, bench: [1.364, 1.364] },
  { id: "ferro", name: "Ferro-alloys in scope", hs: "7202, 7205", group: "Semis, ingots and pig iron", kt: [150.7, 143.5, 171.8], eurM: 175.2, defaultValue: 3.192, bench: [1.331, 1.252] },
  { id: "pig", name: "Pig iron", hs: "7201", group: "Semis, ingots and pig iron", kt: [35.8, 0.0, 119.8], eurM: 40.9, defaultValue: 2.53, bench: [1.21, 1.21] },
  { id: "fastener", name: "Screws, bolts and nuts", hs: "7318", group: "Tubes, long and articles", kt: [113.9, 88.3, 96.8], eurM: 314.3, defaultValue: 5.375, bench: [1.304, 1.293] },
  { id: "gaspipe", name: "Gas pipe", hs: "7306", group: "Tubes, long and articles", kt: [65.0, 62.1, 73.6], eurM: 61.8, defaultValue: 4.32, bench: [1.491, 1.491], quota: [20.4, 19.7] },
  { id: "long", name: "Bars, rod and sections", hs: "7213–7217, 7224–7229", group: "Tubes, long and articles", kt: [105.0, 56.6, 73.9], eurM: 63.2, defaultValue: 5.145, bench: [1.436, 1.39] },
  { id: "article", name: "Other articles", hs: "7326, 7309–7311", group: "Tubes, long and articles", kt: [69.5, 73.5, 72.4], eurM: 296.1, defaultValue: 4.933, bench: [1.486, 1.486] },
  { id: "cast", name: "Cast-iron pipe", hs: "7303", group: "Tubes, long and articles", kt: [86.2, 54.2, 71.5], eurM: 58.4, defaultValue: 2.84, bench: [1.484, 1.484] },
  { id: "struct", name: "Structures", hs: "7308, 7301–7302", group: "Tubes, long and articles", kt: [54.2, 67.8, 66.9], eurM: 138.4, defaultValue: 5.922, bench: [1.489, 1.489] },
  { id: "othertube", name: "Other tube and hollow sections", hs: "7304–7306", group: "Tubes, long and articles", kt: [28.6, 18.8, 45.6], eurM: 65.4, defaultValue: 4.334, bench: [1.464, 1.459] },
  { id: "linepipe", name: "Large welded pipe", hs: "7305", group: "Tubes, long and articles", kt: [11.2, 8.6, 38.9], eurM: 50.1, defaultValue: 4.32, bench: [1.458, 1.458], quota: [2.1, 2.3] },
  { id: "welded", name: "Other welded pipe", hs: "7306", group: "Tubes, long and articles", kt: [40.9, 38.0, 35.1], eurM: 45.9, defaultValue: 4.404, bench: [1.448, 1.443], quota: [12.1, 12.5] },
  { id: "fitting", name: "Pipe fittings", hs: "7307", group: "Tubes, long and articles", kt: [30.8, 29.7, 31.1], eurM: 185.0, defaultValue: 4.484, bench: [1.28, 1.259] },
];

export interface BillOpts {
  vintage?: 2023 | 2024 | 2025; // which year's trade is held flat to 2034
  price?: (year: number) => number;
  quota?: boolean | number; // true = law today; a number scales every quota (the EU may move the total); false = the quota never binds
}
const defaultPrice = (y: number) => priceIn(y, S.basePrice, S.growth);

export const lineCost = (l: Line, year: number, price: number) =>
  cbamCostPerTonne({ year, mode: "default", defaultValue: l.defaultValue, actual: 0, benchmark: l.bench[year < 2028 ? 0 : 1], price }).net;

// Tonnes above the quota are assumed not to ship: they would pay a 50% duty on top of CBAM.
export function lineKt(l: Line, year: number, { vintage = 2025, quota = true }: BillOpts = {}) {
  const kt = l.kt[vintage - 2023];
  if (!l.quota || quota === false) return kt;
  const capped = Math.min(kt, (l.quota[0] + l.quota[1]) * (quota === true ? 1 : quota));
  return year === 2026 ? (kt + capped) / 2 : capped; // the new quota started on 1 July 2026
}

export function billByYear(o: BillOpts = {}) {
  const price = o.price ?? defaultPrice;
  return YEARS.map((year) => {
    const groups = Object.fromEntries(GROUPS.map((g) => [g, 0])) as Record<Group, number>;
    for (const l of LINES) groups[l.group] += lineKt(l, year, o) * 1e3 * lineCost(l, year, price(year));
    return { year, groups, total: Object.values(groups).reduce((a, b) => a + b, 0) };
  });
}
export const indiaBill = (o: BillOpts = {}) => billByYear(o).reduce((a, r) => a + r.total, 0);

// Data file: one row per product and year, served at /data/india-cbam.csv. Every input sits beside the result it produces.
export function indiaCsv(): string {
  const head = "year,product,hs_headings,group,default_tco2_per_t,markup,benchmark_tco2_per_t,cbam_factor,certificate_price_eur,cbam_eur_per_t,tonnes,bill_eur";
  const rows = YEARS.flatMap((y) => LINES.map((l) => {
    const p = defaultPrice(y), cost = lineCost(l, y, p), t = lineKt(l, y) * 1e3;
    return [y, `"${l.name}"`, `"${l.hs.replace(/–/g, "-")}"`, `"${l.group}"`, l.defaultValue, defaultMarkup(y), l.bench[y < 2028 ? 0 : 1], cbamFactor(y), p.toFixed(2), cost.toFixed(2), Math.round(t), Math.round(t * cost)].join(",");
  }));
  return [head, ...rows].join("\n") + "\n";
}

// Tonnes before and after the quota, kt a year from 2027.
export const quotaFill = () => ({ before: LINES.reduce((a, l) => a + l.kt[2], 0), after: LINES.reduce((a, l) => a + lineKt(l, 2027), 0) });

// Quota lines: 2025 tonnes against India's quota, and how much of the product's price CBAM takes on default values.
// Quotas are fixed by product and cannot be swapped, so this ranks which ones are worth filling first.
export const quotaRows = (year = 2027) => LINES.filter((l) => l.quota).map((l) => {
  const priceT = (l.eurM * 1e3) / l.kt[2], cbam = lineCost(l, year, defaultPrice(year));
  return { ...l, quota: l.quota!, priceT, cbam, share: cbam / priceT };
}).sort((a, b) => a.share - b.share);

const CARBON_FLAT = new Set(["hr", "plate", "cr", "metal", "organic", "tin", "semi", "ingot"]);
const EU_QUOTA_MT = 18.346; // Union total today; a delegated act may set it between 14.4 and 22.2 Mt (Reg. (EU) 2026/1384 Art. 8)
// The headline and the tests behind its range. Every test changes one thing.
export function headline() {
  const base = indiaBill(), from2030 = (f: (y: number) => number) => (y: number) => (y < 2030 ? defaultPrice(y) : f(y));
  const tests = [
    { label: "EU cuts its total steel quota to the legal minimum (14.4 Mt)", value: indiaBill({ quota: 14.4 / EU_QUOTA_MT }) },
    { label: "Carbon price €91 in 2030, flat after (ABN AMRO, reform case)", value: indiaBill({ price: from2030(() => 91) }) },
    { label: "2024 trade volumes instead of 2025", value: indiaBill({ vintage: 2024 }) },
    { label: "2023 trade volumes instead of 2025", value: indiaBill({ vintage: 2023 }) },
    { label: "EU raises its total steel quota to the legal maximum (22.2 Mt)", value: indiaBill({ quota: 22.2 / EU_QUOTA_MT }) },
    { label: "Carbon price €120 in 2030, rising to €150 in 2034 (Materia)", value: indiaBill({ price: from2030((y) => 120 * Math.pow(1.25, (y - 2030) / 4)) }) },
    { label: "Quota never binds: India wins enough of the shared quota", value: indiaBill({ quota: false }) },
  ].sort((a, b) => a.value - b.value);
  return {
    base, tests, low: tests[0].value, high: tests[tests.length - 1].value,
    exporters: base * S.passThrough,
    // share from stainless, alloy, tubes, long products and articles: nobody has published measured emissions for them
    unmeasured: 1 - LINES.filter((l) => CARBON_FLAT.has(l.id)).reduce((a, l) => a + YEARS.reduce((b, y) => b + lineKt(l, y) * 1e3 * lineCost(l, y, defaultPrice(y)), 0), 0) / base,
    discounted: billByYear().reduce((a, r, t) => a + r.total / Math.pow(1.1, t), 0), // at 10%
  };
}
