// Inputs with provenance. Confidence: A verified installation data · B regulation / official statistic ·
// C company disclosure · D analyst estimate or derived · E Commission default value.
export type Confidence = "A" | "B" | "C" | "D" | "E";
export interface Sourced { value: number; confidence: Confidence; source: string }
const d = (value: number, confidence: Confidence, source: string): Sourced => ({ value, confidence, source });

// ECB euro reference rates (data-api.ecb.europa.eu, EXR). The only exchange rates in the model.
// `inr`/`usd` = 24 Dec 2026; fy26 = April 2025 to March 2026 average, for company results; y2026 = calendar 2026 to date, for prices.
export const FX = { date: "24 Dec 2026", inr: 99.35, usd: 1.0695, fy26: { inr: 102.47, usd: 1.159 }, y2026: { inr: 107.8, usd: 1.147 } };
const perT = (value: number, ccy: "inr" | "usd") => Math.round(value / FX.fy26[ccy]); // FY26 margin per tonne sold → €

const S = {
  defaults: "Implementing Reg. (EU) 2026/1740 Annex (EUR-Lex OJ L 2026/1740), India: 7207 4.270, 7208/7209/7210 4.280",
  bench: "Implementing Reg. (EU) 2025/2620 Annex, Column B (EUR-Lex OJ L 2025/2620)",
  alDefault: "Implementing Reg. (EU) 2026/1740 Annex I, India, 7601: 1.870",
  are: "Asia Research & Engagement, 'The CBAM Test: Indian Steel's Future in Europe' (1 Sep 2026)",
  ccts: "Draft CCTS steel schedule G.S.R. 517(E), 26 Jun 2026: FY2023-24 plant baselines × 0.85 assumed direct share",
  jsw26: "JSW Steel Annual Report 2025-26: 30.14 Mt crude steel; consolidated EBITDA ₹29,821 cr = ₹10,080 per tonne sold (standalone ₹9,015)",
  sail26: "SAIL press release, 15 May 2026: 19.43 Mt crude steel; EBITDA ₹13,146 cr on 19.93 Mt sold = ₹6,596 per tonne sold",
  tata26: "Tata Steel FY26 production release (Apr 2026): India crude steel 23.48 Mt; FY26 India EBITDA ₹15,213 per tonne sold (FY26 results release)",
  jspl26: "Jindal Steel Q4FY26 earnings presentation: FY26 production 9.25 Mt; adjusted EBITDA ₹10,482 per tonne sold (8.68 Mt)",
  amnsSR: "AM/NS India Sustainability Report 2025-26: EBITDA ₹7,024.72 cr, about ₹9,370 per tonne of crude steel (derived)",
  amns: "Ministry of Steel Annual Report 2025-26: AM/NS 2024-25 production 7.36 Mt; Hazira capacity 9.6 Mtpa (expanding to 15 Mtpa, 2H 2026)",
  hindalco26: "Hindalco Q4FY26 results: Aluminium Upstream EBITDA $1,583 per tonne (FY26)",
  vedanta26: "Vedanta Aluminium FY26: production 2.45 Mt; EBITDA $1,154 per tonne (H2FY26 investor presentation)",
  euAl: "Eurostat Comext DS-045409, 2025: 313 kt of Indian aluminium goods to the EU; split by producer estimated",
  est: "Analyst estimate from FY26 results/annual reports; illustrative, edit before relying on it",
};

export type Sector = "steel" | "aluminium" | "cement";

export interface Product {
  cn: string;
  name: string;
  defaultValue: Sourced; // India country default, direct emissions
  benchmarks: { route: string; value: number }[]; // CBAM Column B benchmarks by route
}

export const PRODUCTS: Record<Sector, Product> = {
  steel: {
    cn: "7208", name: "Hot-rolled flat steel",
    defaultValue: d(4.28, "E", S.defaults),
    benchmarks: [{ route: "BF-BOF", value: 1.37 }, { route: "DRI-EAF", value: 0.481 }, { route: "Scrap-EAF", value: 0.072 }],
  },
  aluminium: {
    cn: "7601", name: "Unwrought aluminium",
    defaultValue: d(1.87, "E", S.alDefault),
    benchmarks: [{ route: "Primary", value: 1.423 }, { route: "Secondary", value: 0.091 }],
  },
  cement: {
    cn: "2523 29", name: "Grey Portland cement",
    defaultValue: d(1.48, "E", "Implementing Reg. (EU) 2026/1740 Annex I, India, 2523 29: 1.390 direct + 0.090 indirect"),
    benchmarks: [{ route: "Grey cement", value: 0.666 }],
  },
};

// Cement is the one modelled sector where indirect (electricity) emissions are charged by law (not in Annex II).
export const INDIRECT_IN_LAW: Record<Sector, boolean> = { steel: false, aluminium: false, cement: true };

export interface Producer {
  id: string;
  name: string;
  sector: Sector;
  route: string;
  routeShares: number[]; // aligned with PRODUCTS[sector].benchmarks; sets the route-weighted benchmark
  production: Sourced; // Mt / yr
  euVolume: Sourced; // Mt / yr shipped to the EU
  actualDirect: Sourced; // tCO2e/t, CBAM-boundary direct embedded emissions
  indirect: Sourced; // tCO2e/t, electricity-related emissions (not charged today for steel / aluminium)
  ebitdaEUR: Sourced; // € / t EBITDA on EU sales, before CBAM
  note: string;
  plants?: Plant[]; // site-level split for the trade-allocation optimiser
}

export interface Plant { name: string; capacity: number; intensity: number; driShare: number } // Mt, tCO2e/t direct

export const PRODUCERS: Producer[] = [
  {
    id: "jsw", name: "JSW Steel", sector: "steel", route: "BF-BOF + some Corex/DRI (Vijayanagar, Dolvi)", routeShares: [0.9, 0.1, 0],
    production: d(30.14, "C", S.jsw26), euVolume: d(1.3, "D", S.are),
    actualDirect: d(2.26, "D", S.ccts + ", weighted Vijayanagar 2.618 and Dolvi 2.722 (Sambalpur exports almost nothing to the EU)"), indirect: d(0.3, "D", S.est),
    ebitdaEUR: d(perT(10080, "inr"), "C", S.jsw26 + "; company average, export margin may differ"),
    note: "The largest Indian exporter to Europe: up to 1.87 Mt in FY26 by its own report, not all of it to the EU.",
    plants: [{ name: "Vijayanagar", capacity: 12.5, intensity: 2.23, driShare: 0.1 }, { name: "Dolvi", capacity: 10, intensity: 2.31, driShare: 0.2 }, { name: "BPSL Sambalpur", capacity: 4.5, intensity: 3.1, driShare: 0.3 }], // D: CCTS plant baselines × 0.85; capacities from company reports, rounded
  },
  {
    id: "tata", name: "Tata Steel (India)", sector: "steel", route: "BF-BOF (Jamshedpur, Kalinganagar)", routeShares: [1, 0, 0],
    production: d(23.48, "C", S.tata26), euVolume: d(0.9, "D", S.are + " (derived from €90–130m 2030 cost)"),
    actualDirect: d(2.14, "D", S.ccts + ", weighted Jamshedpur 2.363, Kalinganagar 2.489, Meramandali 2.840"), indirect: d(0.3, "D", S.est),
    ebitdaEUR: d(perT(15213, "inr"), "C", S.tata26 + "; India average, export margin may be lower"),
    note: "The lowest-carbon of the blast-furnace mills, yet still about 0.8 t above the 2026 free allocation.",
    plants: [{ name: "Jamshedpur", capacity: 11, intensity: 2.01, driShare: 0 }, { name: "Kalinganagar", capacity: 8, intensity: 2.12, driShare: 0 }, { name: "Meramandali", capacity: 5.6, intensity: 2.41, driShare: 0.3 }], // D: CCTS plant baselines × 0.85; capacities from company reports, rounded
  },
  {
    id: "amns", name: "AM/NS India", sector: "steel", route: "Gas DRI-EAF (about two-thirds) + BF-BOF (Hazira)", routeShares: [0.33, 0.67, 0],
    production: d(7.36, "C", S.amns), euVolume: d(0.7, "D", S.est),
    actualDirect: d(1.9, "D", "AM/NS India Sustainability Report 2025-26: Scope 1 14.23 Mt over about 7.5 Mt crude steel (derived); 2.16 with Scope 2 and part of Scope 3"), indirect: d(0.2, "D", "AM/NS India Sustainability Report 2025-26: Scope 2 1.55 Mt (derived)"),
    ebitdaEUR: d(perT(9370, "inr"), "D", S.amnsSR),
    note: "Its DRI share lowers the benchmark (0.481 vs 1.370), so it gets less free allocation than a BF-BOF peer with the same emissions.",
    plants: [{ name: "Hazira", capacity: 9.6, intensity: 1.9, driShare: 0.67 }], // one site, so one average for all routes (Reg. (EU) 2025/2547 Art. 4(6))
  },
  {
    id: "jspl", name: "Jindal Steel (JSPL)", sector: "steel", route: "Coal-gas DRI + BF (Angul, Raigarh)", routeShares: [0.5, 0.5, 0],
    production: d(9.25, "C", S.jspl26), euVolume: d(0.5, "D", S.are + " (derived from €60–80m 2030 cost)"),
    actualDirect: d(2.64, "D", S.ccts + ", Angul 3.138. The company files 2.68 t in total, but its own totals imply more, so the high case is 3.1"), indirect: d(0.4, "D", S.est),
    ebitdaEUR: d(perT(10482, "inr"), "C", S.jspl26),
    note: "Coal-based DRI combines high intensity with a low route benchmark, giving the steepest unit exposure.",
    plants: [{ name: "Angul", capacity: 9, intensity: 2.67, driShare: 0.5 }, { name: "Raigarh", capacity: 3.6, intensity: 2.74, driShare: 0.6 }], // D: CCTS plant baselines × 0.85; capacities from company reports, rounded
  },
  {
    id: "sail", name: "SAIL", sector: "steel", route: "Integrated BF-BOF (>95%)", routeShares: [1, 0, 0],
    production: d(19.43, "C", S.sail26), euVolume: d(0.25, "D", S.est),
    actualDirect: d(2.66, "D", S.ccts + ", weighted five plants 2.951–3.206"), indirect: d(0.3, "D", S.est),
    ebitdaEUR: d(perT(6596, "inr"), "C", S.sail26),
    note: "The highest intensity and the thinnest margin of the five. All its exports in FY26 came to about 0.29 Mt.",
    plants: [{ name: "Bhilai", capacity: 7, intensity: 2.68, driShare: 0 }, { name: "Bokaro", capacity: 4.5, intensity: 2.72, driShare: 0 }, { name: "Rourkela", capacity: 4.3, intensity: 2.51, driShare: 0 }], // D: CCTS plant baselines × 0.85; capacities from company reports, rounded
  },
  {
    id: "vedanta", name: "Vedanta Aluminium", sector: "aluminium", route: "Primary smelting on captive coal power (Jharsuguda, BALCO)", routeShares: [1, 0],
    production: d(2.45, "C", S.vedanta26), euVolume: d(0.15, "D", S.euAl),
    actualDirect: d(1.8, "D", "Anode consumption + PFC; IAI global direct average ≈1.6–2.0 t"), indirect: d(14.5, "D", "≈14.5 MWh/t × captive coal ≈1.0 t/MWh"),
    ebitdaEUR: d(perT(1154, "usd"), "C", S.vedanta26),
    note: "About 20 t CO₂/t corporate footprint, of which only about 1.8 t (anode/PFC) is CBAM-priced today.",
  },
  {
    id: "hindalco", name: "Hindalco (India Al)", sector: "aluminium", route: "Primary smelting on captive coal (Renukoot, Mahan, Aditya)", routeShares: [1, 0],
    production: d(1.35, "C", "Hindalco annual report: ~1.3–1.4 Mt primary aluminium"), euVolume: d(0.1, "D", S.euAl),
    actualDirect: d(1.7, "D", "Anode + PFC estimate"), indirect: d(14, "D", "Captive coal power estimate"),
    ebitdaEUR: d(perT(1583, "usd"), "C", S.hindalco26),
    note: "Downstream (Novelis) diversification softens the exposure; India primary metal is the CBAM-relevant part.",
  },
  {
    id: "ultratech", name: "UltraTech Cement", sector: "cement", route: "Dry-process kilns; OPC + PPC/PSC blends", routeShares: [1],
    production: d(150, "D", "UltraTech FY26 sales ≈ 140–150 Mt"), euVolume: d(0.003, "D", "EU imports of Indian cement < €1m (Eurostat 2025)"),
    actualDirect: d(0.79, "D", "OPC basis: clinker factor ≈0.92 × ≈0.86 t/t clinker; BRSR cementitious avg ≈0.56 (blends lower it)"), indirect: d(0.05, "D", "Captive/grid power ≈ 75 kWh/t"),
    ebitdaEUR: d(12, "D", "≈ ₹1,100–1,200/t EBITDA"),
    note: "A methodology contrast: almost nothing goes to the EU, but cement is where electricity counts.",
  },
  {
    id: "shree", name: "Shree Cement", sector: "cement", route: "Dry-process kilns; high RE/WHR share", routeShares: [1],
    production: d(36, "D", "Shree FY26 ≈ 35–37 Mt"), euVolume: d(0.001, "D", "EU imports of Indian cement < €1m"),
    actualDirect: d(0.77, "D", "OPC basis estimate (BRSR blended avg ≈0.53)"), indirect: d(0.02, "D", "High WHR + solar share"),
    ebitdaEUR: d(12, "D", "≈ ₹1,200/t EBITDA"),
    note: "Heavy waste-heat and solar use lowers the indirect component that CBAM charges for cement.",
  },
  {
    id: "dalmia", name: "Dalmia Bharat", sector: "cement", route: "Blended-cement heavy (PSC/PPC)", routeShares: [1],
    production: d(30, "D", "Dalmia FY26 ≈ 29–31 Mt"), euVolume: d(0.001, "D", "EU imports of Indian cement < €1m"),
    actualDirect: d(0.78, "D", "OPC basis estimate (BRSR blended avg ≈0.46)"), indirect: d(0.04, "D", S.est),
    ebitdaEUR: d(10, "D", "≈ ₹1,000/t EBITDA"),
    note: "Its blended cements (CN 2523 90) sit below the EU benchmark; OPC exports under 2523 29 do not.",
  },
];

export function benchmarkFor(p: Producer): number {
  return PRODUCTS[p.sector].benchmarks.reduce((s, b, i) => s + b.value * (p.routeShares[i] ?? 0), 0);
}

// Country default values (tCO2e/t before mark-up), all from Implementing Reg. (EU) 2026/1740, Annex I.
// Steel is CN 7208; every origin listed is assigned the blast-furnace benchmark, 1.370. Cement is CN 2523 29, total emissions.
export type PeerFlag = "IN" | "CN" | "TR" | "KR" | "AE" | "ID" | "RU" | "UA" | "VN" | "TW" | "JP" | "BR";
export const PEER_DEFAULTS: Record<Sector, { country: string; value: number; flag?: PeerFlag }[]> = {
  steel: [
    { flag: "ID", country: "Indonesia", value: 8.23 }, { flag: "IN", country: "India", value: 4.28 }, { country: "Countries not listed", value: 4.049 },
    { flag: "RU", country: "Russia", value: 3.43 }, { flag: "CN", country: "China", value: 3.187 }, { flag: "UA", country: "Ukraine", value: 2.483 },
    { flag: "TR", country: "Türkiye", value: 2.428 }, { flag: "VN", country: "Vietnam", value: 2.35 }, { flag: "TW", country: "Taiwan", value: 2.31 },
    { flag: "KR", country: "South Korea", value: 2.118 }, { flag: "JP", country: "Japan", value: 2.1 }, { flag: "BR", country: "Brazil", value: 1.62 },
  ],
  cement: [
    { flag: "IN", country: "India", value: 1.48 }, { flag: "CN", country: "China", value: 1.42 }, { flag: "KR", country: "South Korea", value: 0.94 }, { flag: "AE", country: "UAE", value: 0.9 },
  ],
  aluminium: [
    { flag: "CN", country: "China", value: 3.0 }, { flag: "IN", country: "India", value: 1.87 }, { flag: "AE", country: "UAE", value: 1.87 }, { flag: "TR", country: "Türkiye", value: 1.7 }, { flag: "KR", country: "South Korea", value: 0.36 },
  ],
};

// Delivered cost of hot-rolled coil into the EU, December 2026. `cfr` = price at an EU port before CBAM and trade-defence duties.
// Prices: SMM, SteelOrbis and Fastmarkets reports, 11–23 Dec 2026, at $1.0695/€ (grade C). Verified intensities are grade D.
export interface Competitor { flag: "IN" | "TR" | "CN" | "EU"; origin: string; cfr: number; duty?: number; intensity: number; defaultValue?: number; benchmark: number; carbonIncluded?: boolean; note: string }
export const COMPETITORS: Competitor[] = [
  { flag: "IN", origin: "India · verified BF-BOF", cfr: 700, intensity: 2.2, benchmark: 1.37, note: "$745–750/t delivered to Northern Europe, 21–22 Dec 2026" },
  { flag: "IN", origin: "India · on defaults", cfr: 700, intensity: 4.28, defaultValue: 4.28, benchmark: 1.37, note: "Same coil, charged on 4.28 t plus the year's mark-up" },
  { flag: "TR", origin: "Türkiye · EAF-heavy, verified", cfr: 715, intensity: 1.0, benchmark: 0.481, note: "€710–720/t delivered to North-West Europe; mostly scrap and DRI" },
  { flag: "CN", origin: "China · on defaults", cfr: 489, duty: 0.359, intensity: 3.187, defaultValue: 3.187, benchmark: 1.37, note: "€444/t FOB plus €45 freight, plus EU anti-dumping and anti-subsidy duties (18.1–35.9%; the 35.9% residual rate is used)" },
  { flag: "EU", origin: "EU mill", cfr: 825, intensity: 1.8, benchmark: 1.37, carbonIncluded: true, note: "Northern Europe ex-works, 22 Dec 2026. The price already includes the mill's carbon cost, so no CBAM or ETS cost is added" },
];
// Traded check: Fastmarkets, 2–3 Dec 2026, Indian coil in Spain, duty paid.
export const TRADED_INDIA_DDP = 800;

export interface Lever {
  id: string;
  sector: Sector;
  name: string;
  abatement: number; // tCO2/t direct (CBAM-relevant) emissions cut
  scope2Cut: number; // tCO2/t indirect cut (CCTS / corporate targets; CBAM only if indirect is added)
  capex: number; // € per t of annual capacity
  opexDelta: number; // € per t, + is extra cost, − is a saving
  life: number; // years
  trl: number;
  note: string;
  deepCut?: true; // steel's deep-cut routes replace each other: only one can apply to a tonne
  benchAfter?: number; // CBAM benchmark once the tonne has moved to another route
}

// Steel ranges: IEA Iron & Steel Technology Roadmap; MoS 'Greening the Steel Sector' (2024); TERI/CSTEP.
// Aluminium ranges: IAI, IEA Aluminium tracking, CEEW smelter studies. All D grade.
export const LEVERS: Lever[] = [
  { id: "ee", sector: "steel", name: "Energy efficiency (WHR, TRT, CDQ, PCI)", abatement: 0.2, scope2Cut: 0.05, capex: 30, opexDelta: -8, life: 15, trl: 9, note: "Pays for itself on energy savings; CBAM avoidance comes on top." },
  { id: "scrap", sector: "steel", name: "Higher scrap charge in BOF (15→25%)", abatement: 0.15, scope2Cut: 0, capex: 5, opexDelta: 6, life: 10, trl: 9, note: "Scrap is scarce and dear in India; it is the cost, not the capex, that limits this." },
  { id: "bio", sector: "steel", name: "Biochar / biomass injection in BF", abatement: 0.1, scope2Cut: 0, capex: 8, opexDelta: 4, life: 10, trl: 7, note: "Limited by the biomass supply chain." },
  { id: "re", sector: "steel", name: "Round-the-clock renewable PPA", abatement: 0, scope2Cut: 0.3, capex: 0, opexDelta: -3, life: 25, trl: 9, note: "Zero steel CBAM benefit today: indirect emissions of iron & steel are outside the charge (Annex II)." },
  { id: "ngdri", sector: "steel", name: "Shift part of output to gas DRI-EAF", abatement: 0.6, scope2Cut: 0, capex: 250, opexDelta: 40, life: 25, trl: 9, deepCut: true, benchAfter: 0.481, note: "Imported LNG makes this OPEX-heavy in India. The tonne also drops to the 0.481 DRI benchmark, so it raises CBAM until 2029." },
  { id: "ccus", sector: "steel", name: "CCUS on BF/coke-oven gas", abatement: 0.8, scope2Cut: 0, capex: 300, opexDelta: 55, life: 20, trl: 6, deepCut: true, note: "Needs storage clusters that do not exist yet." },
  { id: "h2", sector: "steel", name: "Green H₂-DRI-EAF (new line)", abatement: 1.6, scope2Cut: 0, capex: 650, opexDelta: 180, life: 25, trl: 6, deepCut: true, benchAfter: 0.481, note: "IEA: 50–140% costlier than BF-BOF. Priced here at today's hydrogen cost; the hydrogen option lets that cost fall." },
  { id: "pfc", sector: "aluminium", name: "PFC / anode-effect control & point feeders", abatement: 0.3, scope2Cut: 0.2, capex: 25, opexDelta: -4, life: 15, trl: 9, note: "Cuts the direct emissions that CBAM does charge; also saves power." },
  { id: "inert", sector: "aluminium", name: "Inert anode retrofit", abatement: 1.4, scope2Cut: 0, capex: 450, opexDelta: 25, life: 20, trl: 6, note: "Removes anode CO₂ entirely; still pre-commercial (ELYSIS)." },
  { id: "alre", sector: "aluminium", name: "RTC renewables for 50% of smelter load", abatement: 0, scope2Cut: 7, capex: 0, opexDelta: 90, life: 25, trl: 9, note: "Halves the real footprint but earns zero CBAM saving unless indirect emissions are added." },
];
LEVERS.push(
  { id: "lc3", sector: "cement", name: "Clinker substitution / LC3 (fly ash, slag, calcined clay)", abatement: 0.12, scope2Cut: 0.01, capex: 10, opexDelta: -3, life: 15, trl: 9, note: "India's strongest lever, already widely used (PPC/PSC)." },
  { id: "afr", sector: "cement", name: "Alternative fuels (RDF, biomass) in kiln", abatement: 0.05, scope2Cut: 0, capex: 8, opexDelta: 0, life: 15, trl: 9, note: "Limited by the quality of the waste supply chain." },
  { id: "whr", sector: "cement", name: "Waste-heat recovery power", abatement: 0, scope2Cut: 0.03, capex: 15, opexDelta: -4, life: 20, trl: 9, note: "Counts for cement CBAM, because indirect emissions are in scope." },
  { id: "cre", sector: "cement", name: "Renewable PPA for grinding & kiln drives", abatement: 0, scope2Cut: 0.03, capex: 0, opexDelta: -1, life: 25, trl: 9, note: "Unlike steel and aluminium, this does reduce cement CBAM today." },
  { id: "cccs", sector: "cement", name: "CCUS on kiln flue gas", abatement: 0.45, scope2Cut: -0.05, capex: 150, opexDelta: 45, life: 20, trl: 7, note: "The only route to deep cuts in process (calcination) CO₂." },
);

// EU imports from India, 2025 (Eurostat Comext DS-045409: CIF value in € m, net kt).
// inScope: already in CBAM Annex I. Defaults and benchmarks are the official values, weighted by the 8-digit codes India ships.
// agreed: in the provisional deal of 30 Nov 2026 (Council doc. 16912/26, 417 tariff lines from 1 Jan 2028), not adopted. Only some lines of
// each heading are covered and no default exists yet, so the whole heading is priced at hot-rolled steel's values: an upper bound.
export interface Downstream { hs: string; product: string; eurM: number; kt: number; metal: "steel" | "aluminium"; metalShare: number; defaultValue: number; bench: number; status: "inScope" | "agreed"; cluster: string }
const agreed = { metal: "steel", defaultValue: 4.28, bench: 1.37, status: "agreed" } as const;
export const DOWNSTREAM: Downstream[] = [
  { hs: "8708", product: "Motor-vehicle parts", eurM: 1445.1, kt: 285.8, metalShare: 0.7, cluster: "Chennai, Pune, NCR", ...agreed },
  { hs: "8483", product: "Transmission shafts, gears and housings", eurM: 713.8, kt: 117.1, metalShare: 0.85, cluster: "Rajkot, Coimbatore, Pune", ...agreed },
  { hs: "8504", product: "Transformers and converters", eurM: 587.0, kt: 47.8, metalShare: 0.5, cluster: "Vadodara, Bengaluru", ...agreed },
  { hs: "8503", product: "Parts of motors and generators", eurM: 266.3, kt: 62.6, metalShare: 0.7, cluster: "Bengaluru, Pune", ...agreed },
  { hs: "7325", product: "Cast articles of iron or steel", eurM: 250.4, kt: 144.9, metalShare: 1, cluster: "Kolkata–Howrah, Rajkot, Coimbatore", ...agreed },
  { hs: "8431", product: "Parts for cranes and earth-moving machines", eurM: 159.4, kt: 40.3, metalShare: 0.85, cluster: "Pune, Chennai", ...agreed },
  { hs: "7323", product: "Kitchen and household articles", eurM: 97.5, kt: 18.4, metalShare: 0.95, cluster: "Moradabad, NCR", ...agreed },
  { hs: "7320", product: "Springs", eurM: 33.3, kt: 13.4, metalShare: 0.95, cluster: "Pune, Chennai", ...agreed },
  { hs: "7318", product: "Screws, bolts, nuts, washers", eurM: 314.3, kt: 96.8, metal: "steel", metalShare: 1, defaultValue: 5.375, bench: 1.304, status: "inScope", cluster: "Ludhiana, Jalandhar, Rajkot" },
  { hs: "7326", product: "Other articles of iron or steel", eurM: 282.7, kt: 70.6, metal: "steel", metalShare: 1, defaultValue: 4.91, bench: 1.488, status: "inScope", cluster: "Moradabad, Ludhiana" },
  { hs: "7304", product: "Seamless tubes and pipes", eurM: 195.5, kt: 33.3, metal: "steel", metalShare: 1, defaultValue: 6.047, bench: 1.221, status: "inScope", cluster: "Gujarat, Maharashtra" },
  { hs: "7308", product: "Structures and parts of structures", eurM: 133.7, kt: 65.9, metal: "steel", metalShare: 1, defaultValue: 5.93, bench: 1.491, status: "inScope", cluster: "Gujarat, Tamil Nadu" },
  { hs: "7306", product: "Welded tubes and pipes", eurM: 124.6, kt: 127.5, metal: "steel", metalShare: 1, defaultValue: 4.349, bench: 1.478, status: "inScope", cluster: "Gujarat, Maharashtra" },
  { hs: "7616", product: "Other articles of aluminium", eurM: 76.5, kt: 6.0, metal: "aluminium", metalShare: 1, defaultValue: 4.126, bench: 1.485, status: "inScope", cluster: "Moradabad" },
  { hs: "7610", product: "Aluminium structures", eurM: 9.2, kt: 1.4, metal: "aluminium", metalShare: 1, defaultValue: 3.444, bench: 1.493, status: "inScope", cluster: "Gujarat" },
  { hs: "7217", product: "Wire of iron or non-alloy steel", eurM: 2.1, kt: 1.8, metal: "steel", metalShare: 1, defaultValue: 4.27, bench: 1.378, status: "inScope", cluster: "Gujarat, Punjab" },
];

// EU imports of CBAM iron & steel from India by CN heading, 2025, kt (Eurostat Comext DS-045409 via cbamguide.com/countries/india).
export const EU_STEEL_BY_CN = [
  { cn: "7210 coated flat", kt: 833 },
  { cn: "7208 hot-rolled flat", kt: 790 },
  { cn: "7209 cold-rolled flat", kt: 478 },
  { cn: "7206 ingots", kt: 280 },
  { cn: "7207 semi-finished", kt: 266 },
  { cn: "Other (bars, tubes, alloy)", kt: 1363 },
];
export const EU_STEEL_TOTAL_KT = 4010;
