// India's carbon-price designs under Article 9, and the downstream radar.
import { YEARS, cbamFactor, defaultMarkup, priceIn } from "./cbam";
import { DOWNSTREAM, PRODUCERS } from "./data";
import { quotaFill } from "./india";
import { DEFAULT_SCENARIO, producerCost, type Scenario } from "./model";

// Three ways India could price steel's carbon, and what the EU would credit (Reg. (EU) 2026/2498).
export type Design = "exportLevy" | "ccts" | "allOutput";
// Draft CCTS steel notification G.S.R. 517(E), 26 Jun 2026: 255 units, FY2023-24 baseline emissions and output-weighted average cut.
export const CCTS_DRAFT = { mtCO2: 358.6, cut: 0.0559, units: 255 };
export function carbonPriceDesign(design: Design, price: number, s: Scenario = DEFAULT_SCENARIO) {
  const ps = PRODUCERS.filter((p) => p.sector === "steel");
  const vol = ps.reduce((a, p) => a + p.euVolume.value, 0);
  const euT = quotaFill().after * 1e3; // tonnes a year India can still ship, priced at the five mills' average verified intensity
  const share = design === "ccts" ? CCTS_DRAFT.cut : 1; // share of emissions that carries the price
  return YEARS.map((year) => {
    if (year < 2027) return { year, paid: 0, credited: 0 }; // no scheme can bind steel before 2027
    let exportsCO2 = 0, credited = 0;
    for (const p of ps) {
      const t = (p.euVolume.value / vol) * euT, e = p.actualDirect.value;
      exportsCO2 += t * e;
      // recital 13: a price charged only on exported goods is not eligible. Upper bound: every credit is bought, and all of it counts as direct emissions.
      if (design !== "exportLevy") credited += t * Math.min(producerCost(p, { ...s, originCarbonPrice: 0 }, "actual", { year }).net, price * e * share);
    }
    return { year, paid: price * share * (design === "exportLevy" ? exportsCO2 : CCTS_DRAFT.mtCO2 * 1e6), credited };
  });
}

// Downstream / MSME: CBAM € per unit of a metal-containing product.
export function downstreamCostPerUnit(weightKg: number, metalShare: number, certsPerTonneMetal: number, price: number) {
  return (weightKg / 1000) * metalShare * certsPerTonneMetal * price;
}

// Downstream radar rows: yearly CBAM per heading, on the official default against verified supplier data.
// ponytail: one verified intensity per metal (steel 2.2, aluminium 1.8, grade D); use supplier data per heading once it exists.
export function downstreamRows(year: number, adopted: boolean, s: Scenario = DEFAULT_SCENARIO) {
  const P = priceIn(year, s.basePrice, s.growth), F = cbamFactor(year);
  return DOWNSTREAM.map((d) => {
    const live = d.status === "inScope" || (adopted && year >= 2028);
    const t = live ? d.kt * 1e3 * d.metalShare * P : 0;
    const v = t * Math.max(0, (d.metal === "steel" ? 2.2 : 1.8) - F * d.bench), df = t * Math.max(0, d.defaultValue * (1 + defaultMarkup(year)) - F * d.bench);
    return { ...d, live, v, df, pctValue: df / (d.eurM * 1e6) };
  }).sort((a, b) => b.eurM - a.eurM);
}

// MSME clusters ranked by annual CBAM on defaults. shortcut: a heading's cost is split equally across the clusters it lists.
export function clusterExposure(rows: ReturnType<typeof downstreamRows>) {
  const m = new Map<string, { cluster: string; inScope: number; agreed: number; headings: string[] }>();
  for (const r of rows) {
    const cs = r.cluster.split(",").map((c) => c.trim()).filter(Boolean);
    for (const c of cs) {
      const e = m.get(c) ?? { cluster: c, inScope: 0, agreed: 0, headings: [] };
      e[r.status] += r.df / cs.length;
      e.headings.push(r.hs);
      m.set(c, e);
    }
  }
  return [...m.values()].sort((a, b) => b.inScope + b.agreed - (a.inScope + a.agreed));
}
