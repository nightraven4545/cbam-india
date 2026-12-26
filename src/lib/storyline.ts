// The engagement storyline: issue tree, hypotheses, workplan, initiatives and risks.
// Headline numbers quoted in the narrative are computed here from the engine.
import { COMPETITORS, DOWNSTREAM, FX, PRODUCERS } from "./data";
import { DEFAULT_SCENARIO as S, crossoverPrice, producerSummary, tornado, trajectory } from "./model";
import { carbonPriceDesign } from "./policy";
import { priceIn } from "./cbam";
import { billByYear, headline, quotaFill } from "./india";
import { DEFAULT_H2, h2Option } from "./options";
import { DEFAULT_RISK, exposureStats, pricePaths } from "./risk";
import { flatPath, routingMax, valueAtStake } from "./roadmap";
import type { INode, GRow } from "@/components/consulting/charts";

const full = { ...S, passThrough: 1 };
const eur = (n: number) => `${n < 0 ? "−" : ""}€${Math.abs(Math.round(n)).toLocaleString("en-IN")}`;
const m = (n: number) => `€${Math.round(n / 1e6).toLocaleString("en-IN")}m`;
const bn = (n: number) => `€${(n / 1e9).toFixed(1)}bn`;
const bn0 = (n: number) => `€${Math.round(n / 1e9)}bn`;
const pct = (n: number) => `${Math.round(n * 100)}%`;

// Reported price range for an Indian carbon credit (CII, quoted by S&P Global, Nov 2026): US$5–10. No credit has traded.
export const CCC_USD = [5, 10] as const;

export function facts() {
  const steel = PRODUCERS.filter((p) => p.sector === "steel");
  const sums = steel.map((p) => ({ p, r: producerSummary(p, full), t: trajectory(p, full) }));
  const tata = sums.find((x) => x.p.id === "tata")!, jsw = sums.find((x) => x.p.id === "jsw")!;
  const bill = billByYear(), india = headline(), quota = quotaFill(), flat = flatPath(), vas = valueAtStake();
  const [verifiedCoil, defaultCoil, turkey] = COMPETITORS;
  const eu = COMPETITORS.find((c) => c.flag === "EU")!;
  const risk = exposureStats(jsw.p, S, "actual", pricePaths(S, DEFAULT_RISK));
  const credited = (price: number) => carbonPriceDesign("ccts", price / FX.usd).reduce((a, r) => a + r.credited, 0);
  const h2 = h2Option(S, DEFAULT_H2);
  const ds = (st: "inScope" | "agreed") => DOWNSTREAM.filter((d) => d.status === st).reduce((a, d) => a + d.eurM, 0) / 1000;
  const vedanta = PRODUCERS.find((p) => p.id === "vedanta")!;
  return {
    sums, tata, jsw, india, quota, flat, vas, bill26: bill[0].total, bill34: bill[8].total,
    defaultPerT: flat[0].defaults, verifiedPerT: flat[0].verified, verifyShare: 1 - vas.verified / vas.onDefaults,
    x2034: [Math.min(...sums.map((x) => x.t[8].actual)), Math.max(...sums.map((x) => x.t[8].actual))] as const,
    xEUdefault: crossoverPrice(defaultCoil, eu, 2026, "law")!, xEUverified: crossoverPrice(verifiedCoil, eu, 2026, "law")!, xTurkey: crossoverPrice(verifiedCoil, turkey, 2026, "law")!,
    risk, topDriver: tornado(jsw.p, S).rows[0].driver,
    allOutput: carbonPriceDesign("allOutput", 20)[1], exportLevy: carbonPriceDesign("exportLevy", 20)[1], ccts: [credited(CCC_USD[0]), credited(CCC_USD[1])] as const,
    h2, h2last: { year: h2.breakEven[h2.breakEven.length - 1].year, price: h2.breakEven[h2.breakEven.length - 1].price! }, path2034: priceIn(2034, S.basePrice, S.growth), routing: routingMax(),
    dsIn: ds("inScope"), dsAgreed: ds("agreed"),
    alVerified: producerSummary(vedanta, full).act.net, alIndirect: producerSummary(vedanta, { ...full, includeIndirect: true }).act.net,
    fmt: { eur, m, bn, bn0, pct },
  };
}

export function issueTree(): INode {
  const f = facts();
  return {
    id: "root", q: "How should Indian steel and aluminium producers, and the Indian state, respond to the EU CBAM to protect EU margins over 2026–34?",
    children: [
      { id: "a", q: "A. How large is the exposure, and when does it bite?", status: "answered", children: [
        { id: "a1", q: "What does the regulation charge per tonne in 2026?", status: "answered", finding: `${eur(f.defaultPerT)}/t on default values against about ${eur(f.verifiedPerT)}/t with verified data, averaged over the five largest mills. The "2.5% year" is a myth.`, href: "/model" },
        { id: "a2", q: "What is the total, and how does it grow?", status: "answered", finding: `About ${bn0(f.india.base)} over 2026–34 if every tonne stays on default values, inside the EU quota. Tests run from ${bn0(f.india.low)} to ${bn0(f.india.high)}.`, href: "/" },
        { id: "a3", q: "How uncertain is it?", status: "answered", finding: `Two-thirds of the total falls after 2029, beyond the last market price. JSW's own 2026–34 cost: median ${m(f.risk.p50)}, worst-5% average ${m(f.risk.cvar95)}.`, href: "/model" },
      ] },
      { id: "b", q: "B. Who is most exposed, and why?", status: "answered", children: [
        { id: "b1", q: "Which producers pay most per tonne?", status: "answered", finding: "Jindal Steel and SAIL, in every year. SAIL also has the thinnest margin to absorb it.", href: "/industry" },
        { id: "b2", q: "Where does India stand against competing origins?", status: "answered", finding: `On defaults, Indian coil costs more than an EU mill's above ${eur(f.xEUdefault)}/tCO₂. Verified, it stays cheaper up to ${eur(f.xEUverified)}, but loses to verified Turkish coil above ${eur(f.xTurkey)}.`, href: "/model" },
        { id: "b3", q: "Who else is exposed beyond the big mills?", status: "answered", finding: `Engineering goods worth €${f.dsIn.toFixed(1)}bn are already in scope. The agreed 2028 extension touches headings worth up to €${f.dsAgreed.toFixed(1)}bn.`, href: "/policy" },
      ] },
      { id: "c", q: "C. Which moves protect the margin, and in what order?", status: "answered", children: [
        { id: "c1", q: "What is verified data worth?", status: "answered", finding: `About ${eur(f.vas.onDefaults - f.vas.verified)} a tonne on average over 2026–34, or ${pct(f.verifyShare)} of the default cost.`, href: "/roadmap" },
        { id: "c2", q: "Which decarbonisation levers pay back?", status: "answered", finding: "Efficiency pays now. Scrap about breaks even on a dedicated EU line and biochar falls just short. Gas DRI, carbon capture and hydrogen need a premium or a higher carbon price.", href: "/model" },
        { id: "c3", q: "Can cleaner plants be routed to Europe?", status: "partly", finding: `Only between separate sites, and worth at most ${m(f.routing)} over nine years. The agreed EU text treats it as resource shuffling.`, href: "/roadmap" },
        { id: "c4", q: "When should hydrogen steel be built?", status: "partly", finding: `Not yet. Building in ${f.h2last.year} breaks even at ${eur(f.h2last.price)}/tCO₂, against ${eur(f.path2034)} on our price path.`, href: "/model" },
      ] },
      { id: "d", q: "D. What should government and industry bodies do?", status: "partly", children: [
        { id: "d1", q: "Can India keep the CBAM revenue?", status: "answered", finding: `Not with an export levy: the EU credits none of it. Under CCTS the credit is at most ${m(f.ccts[0])}–${m(f.ccts[1]).slice(1)} over 2027–34.`, href: "/policy" },
        { id: "d2", q: "How should MSMEs be supported?", status: "partly", finding: "Mills sharing verified data with their MSME customers, and shared verification desks in the main clusters.", href: "/policy" },
        { id: "d3", q: "What should India use the trade agreement for?", status: "open", finding: "Better data behind India's default values, and recognition of Indian verifiers. Both are named in its CBAM annex.", href: "/roadmap" },
      ] },
    ],
  };
}

export interface Hypothesis { h: string; verdict: "confirmed" | "rejected" | "refined"; evidence: string; figure: string; figureLabel: string }
export function hypotheses(): Hypothesis[] {
  const f = facts(), y30 = f.flat.find((r) => r.year === 2030)!;
  return [
    { h: "2026 is a cheap \"2.5% year\"", verdict: "rejected", figure: `${eur(f.verifiedPerT)}/t`, figureLabel: "already owed in 2026 with verified data", evidence: `The 2.5% applies to the benchmark, not to the bill. Verified steel already owes about ${eur(f.verifiedPerT)}/t; default values cost ${eur(f.defaultPerT)}/t.` },
    { h: "Verified data is worth more than any furnace upgrade before 2030", verdict: "confirmed", figure: `${eur(f.defaultPerT - f.verifiedPerT)}/t`, figureLabel: "saved by verified data in 2026", evidence: `Verified data saves ${eur(f.defaultPerT - f.verifiedPerT)}/t from the first tonne. Efficiency, scrap and biochar together save ${eur(y30.verified - y30.after)}/t by 2030.` },
    { h: "Renewable power contracts cut steel CBAM", verdict: "rejected", figure: "€0/t", figureLabel: "steel CBAM saved by renewable power today", evidence: "Iron and steel are charged on direct emissions only (Annex II). Renewable power counts in India's own carbon market and with buyers, not for CBAM." },
    { h: "Indian coil is cost-competitive in the EU regardless of CBAM", verdict: "refined", figure: `${eur(f.xEUdefault)}/tCO₂`, figureLabel: "price above which it loses to EU mills on defaults", evidence: `True only with verified data, and only against EU mills (up to ${eur(f.xEUverified)}/tCO₂). Verified Turkish coil is cheaper above ${eur(f.xTurkey)}/tCO₂, which is below today's price.` },
    { h: "Aluminium is the bigger risk than steel", verdict: "refined", figure: `${eur(f.alVerified)}/t`, figureLabel: "aluminium CBAM today, verified", evidence: `Aluminium owes ${eur(f.alVerified)}/t today. If electricity entered the scope it would owe about ${eur(f.alIndirect)}/t. That is a tail risk, not a current one.` },
    { h: "Green hydrogen steel pays back on CBAM savings alone", verdict: "rejected", figure: `${eur(f.h2.npvNow)}/t`, figureLabel: "value if built in 2026", evidence: `Building now loses ${eur(-f.h2.npvNow)}/t. By ${f.h2last.year} it needs a certificate price of ${eur(f.h2last.price)}, above the ${eur(f.path2034)} on our path.` },
    { h: "India's carbon market will let India keep the money", verdict: "rejected", figure: `${m(f.ccts[0])}–${m(f.ccts[1]).slice(1)}`, figureLabel: "most the EU could credit under CCTS, 2027–34", evidence: `CCTS charges only the emissions above a target, and steel targets are still a draft. An export levy would earn nothing (Reg. (EU) 2026/2498, recital 13).` },
    { h: "Only large integrated mills are affected", verdict: "rejected", figure: `€${f.dsIn.toFixed(1)}bn`, figureLabel: "engineering goods already in scope", evidence: `Fasteners, tubes, structures and similar goods worth €${f.dsIn.toFixed(1)}bn in 2025 are already in scope, much of it from MSME clusters.` },
  ];
}

export const WORKPLAN: GRow[] = [
  { stream: "Diagnose", task: "Regulation decoded; engine built and unit-tested", start: 1, end: 1, milestone: "Engine signed off" },
  { stream: "Diagnose", task: "Data gathering: defaults, Comtrade, BRSR, CCTS", start: 1, end: 2 },
  { stream: "Deep dives", task: "Producer exposure, risk and sensitivity", start: 2, end: 3 },
  { stream: "Deep dives", task: "Competitiveness, aluminium, cement", start: 3, end: 4, milestone: "Hypotheses tested" },
  { stream: "Solutions", task: "Lever economics, optimiser, H₂ real option", start: 4, end: 5 },
  { stream: "Solutions", task: "Policy: Article 9, MSME radar", start: 4, end: 5 },
  { stream: "Roadmap", task: "Value at stake, prioritisation, roadmap", start: 5, end: 6 },
  { stream: "Roadmap", task: "Executive deck and steering committee", start: 6, end: 6, milestone: "SteerCo" },
];

export interface Initiative {
  id: string; name: string; owner: "Company" | "Government" | "MSME clusters"; horizon: "Now" | "2026–29" | "2030+";
  impact: number; // 1–5, analyst judgement of value over 2026–34
  perT?: number; // modelled value, € per tonne of flat steel, 2026–34 average (only where the engine computes it)
  ease: number; kpi: string; first90: string;
  // Proposed plan timing (analyst proposal, not a model output): active years and one decision or delivery milestone.
  start: number; end: number; milestone?: { year: number; label: string };
}
export function initiatives(): Initiative[] {
  const v = valueAtStake();
  const step = (label: string) => -v.steps.find((s) => s.label === label)!.value;
  return [
    { id: "i1", name: "Verify CBAM emissions at every EU-supplying plant", owner: "Company", horizon: "Now", impact: 5, perT: step("Verify emissions"), ease: 3.5, kpi: "% of EU tonnes with verified data", first90: "Book an accredited verifier now (few exist); map plants to CN codes; collect mill certificates for melt and pour; get CO₂ data from anyone who sells you iron or slab, because it counts in yours", start: 2026, end: 2027, milestone: { year: 2027, label: "2026 data verified by 30 Sep" } },
    { id: "i2", name: "Index and hedge the CBAM cost in EU contracts", owner: "Company", horizon: "Now", impact: 4, ease: 3.5, kpi: "Pass-through share borne by exporter", first90: "Name the import year in every clause: 2026 is priced by quarter, 2027 by week. Set who bears price, data and rupee–euro risk", start: 2026, end: 2027, milestone: { year: 2027, label: "Top EU contracts re-signed" } },
    { id: "i3", name: "Efficiency stack (waste heat, top-gas turbines, dry quenching, coal injection)", owner: "Company", horizon: "2026–29", impact: 3, perT: step("Efficiency stack"), ease: 3, kpi: "Direct tCO₂/t at EU-supplying plants", first90: "Energy audit; shortlist projects with a payback under four years", start: 2026, end: 2029, milestone: { year: 2028, label: "Projects commissioned" } },
    { id: "i4", name: "More scrap and biochar in the blast-furnace route", owner: "Company", horizon: "2026–29", impact: 3, perT: step("Scrap + biochar"), ease: 2.5, kpi: "Scrap share; biochar t/yr", first90: "Secure scrap contracts; run a biochar trial at one furnace", start: 2027, end: 2030, milestone: { year: 2028, label: "Scrap and biochar at scale" } },
    { id: "i5", name: "Fill the quotas where CBAM takes the least of the price", owner: "Company", horizon: "Now", impact: 3, ease: 3.5, kpi: "CBAM as % of selling price, by quota", first90: "Rank quota products by CBAM share of price; plan shipments to the quarterly quota openings", start: 2026, end: 2034, milestone: { year: 2027, label: "Quota plan by product" } },
    { id: "i6", name: "Hydrogen-ready DRI as a staged option", owner: "Company", horizon: "2030+", impact: 2, ease: 1.5, kpi: "Certificate price, hydrogen cost, premium", first90: "Reserve site and power; ask for a hydrogen-ready design in any gas-DRI study", start: 2028, end: 2034, milestone: { year: 2030, label: "Go / no-go on hydrogen DRI" } },
    { id: "i7", name: "Final CCTS steel targets with credits the EU can count", owner: "Government", horizon: "2026–29", impact: 2, ease: 2.5, kpi: "Steel plants with a creditable carbon price", first90: "Notify the draft steel targets; publish an official average credit price", start: 2026, end: 2028, milestone: { year: 2027, label: "Steel targets final" } },
    { id: "i8", name: "Verifier capacity in India", owner: "Government", horizon: "Now", impact: 4, ease: 3, kpi: "Accredited verifiers; days to verify", first90: "Use the agreement between Sweden's Swedac and India's NABCB; publish a list of verifiers open to Indian plants", start: 2026, end: 2027, milestone: { year: 2027, label: "Indian verifiers accredited" } },
    { id: "i9", name: "Use the trade agreement's CBAM dialogue", owner: "Government", horizon: "2026–29", impact: 3, ease: 2, kpi: "Default value reviewed; verifiers recognised", first90: "Table plant data behind India's 4.28 t default; ask for recognition of accreditation bodies", start: 2026, end: 2028, milestone: { year: 2027, label: "Default-value data tabled" } },
    { id: "i10", name: "Mills share verified data with MSME customers", owner: "MSME clusters", horizon: "Now", impact: 4, ease: 4, kpi: "% of MSME EU shipments with supplier data", first90: "Agree one data template; pilot it with Ludhiana fastener makers", start: 2026, end: 2028, milestone: { year: 2027, label: "Data template in 3 clusters" } },
    { id: "i11", name: "Cluster verification desks (Ludhiana, Rajkot, Moradabad)", owner: "MSME clusters", horizon: "Now", impact: 3, ease: 4, kpi: "Firms reporting; cost per report", first90: "Set up with exporter bodies; share one verifier panel", start: 2026, end: 2027, milestone: { year: 2027, label: "Desks open" } },
    { id: "i12", name: "Green premium offtakes with EU buyers", owner: "Company", horizon: "2030+", impact: 2, ease: 2, kpi: "€/t premium on low-carbon tonnes", first90: "Approach carmakers and appliance makers with Scope 3 targets", start: 2028, end: 2034, milestone: { year: 2029, label: "First premium offtake" } },
  ];
}

// What could break the plan. Every entry names what it would change and what to do about it.
export interface PlanRisk { risk: string; why: string; hits: string; act: string; level: "red" | "amber" | "green" }
export const RISKS: PlanRisk[] = [
  { risk: "The EU restricts verified data for Indian steel", level: "red", why: "The amendment agreed on 9 December 2026 lets the Commission limit actual emissions data for a product and origin it finds at high risk of abuse or resource shuffling. India is not named, but it fits the tests: no carbon price on steel yet, plants far apart in carbon intensity, large volumes.", hits: "Verify first. Goods could fall back to default values.", act: "Keep melt-and-pour certificates and plant records. Do not rebuild the export mix around the cleanest plant." },
  { risk: "Too few verifiers before 30 September 2027", level: "red", why: "The Commission has published no list of accredited verifiers. One tracking site counted at least eleven by 24 November 2026, and only seven EU accreditation bodies take applicants from outside the EU.", hits: "The 2026 declaration. Unverified tonnes are charged on default values.", act: "Book a slot in the first quarter of 2027." },
  { risk: "Benchmarks from 2027 change", level: "amber", why: "The 2026 benchmarks rest on estimates and should be updated for imports from 1 January 2027. No update had been published by 25 December 2026.", hits: "Every figure after 2026 on this site. The direction for steel is not known.", act: "Treat 2027 onwards as provisional; re-run the model when the act appears." },
  { risk: "The EU changes its steel quota", level: "amber", why: "A delegated act can set the EU total between 14.4 and 22.2 Mt. Unused quota is sure to carry over only until 30 June 2027.", hits: "Volume, and the headline: about €12bn at the minimum and €14bn at the maximum.", act: "Plan by quarter. Do not rely on the shared quota, which shrinks by 17% in 2027." },
  { risk: "India's default value is cut", level: "amber", why: "The exporters' council EEPC India asked for lower default values in December 2026, and the trade agreement opens talks on the data behind them.", hits: "The value of verification would shrink. The bill on unverified goods would fall.", act: "Verify anyway: the certificate also proves origin and protects against the first risk." },
  { risk: "Waiting for CBAM to be struck down", level: "green", why: "The EU Court dismissed Poland's challenge on 12 November 2026. A WTO panel on Russia's complaint will not report before early 2028.", hits: "Nothing before 2028 at the earliest.", act: "Do not plan on it." },
];
