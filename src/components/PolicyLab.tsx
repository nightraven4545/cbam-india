"use client";

import { useMemo, useState } from "react";
import { Ban, Clock, Euro, Flame, Landmark, Layers, Lock, Package, ShieldCheck, TriangleAlert, Users, Weight, type LucideIcon } from "lucide-react";
import { DEFAULT_SCENARIO } from "@/lib/model";
import { PRODUCTS } from "@/lib/data";
import { CCTS_DRAFT, carbonPriceDesign, clusterExposure, downstreamCostPerUnit, downstreamRows, type Design } from "@/lib/policy";
import { cbamFactor, defaultMarkup, priceIn } from "@/lib/cbam";
import { Slider, eur, m, pct } from "./ui";
import { TreemapChart } from "./consulting/charts";
import { Exhibit } from "./consulting/Exhibit";
import { Takeaway } from "./consulting/ApproachParts";
import { LawBadge } from "./visual/indicators";

const S = DEFAULT_SCENARIO;
const eurM = (n: number) => `€${Math.round(n).toLocaleString("en-IN")}m`;

const DESIGNS: { id: Design; I: LucideIcon; name: string; who: string; eu: string; statusText: string }[] = [
  { id: "exportLevy", I: Ban, name: "Levy on exports only", who: "Exporters pay on every tonne sent to the EU", eu: "Not eligible: a price paid only on exported goods earns no credit (recital 13)", statusText: "Ruled out by EU law" },
  { id: "ccts", I: Layers, name: "CCTS, India's carbon market", who: "Plants above their target buy credits from plants below it", eu: "Listed by the EU. Only credits a plant buys count, and only for direct emissions", statusText: "Steel targets still a draft" },
  { id: "allOutput", I: Landmark, name: "Price on all steel output", who: "Every covered steel plant pays on every tonne, sold at home or abroad", eu: "Eligible in principle, once it exists and applies to everyone", statusText: "No such plan in India" },
];

// The three ways India could price steel's carbon: what industry would pay at home against what the EU would take off the bill.
export function CarbonPrice() {
  const [price, setPrice] = useState(20);
  const rows = useMemo(() => DESIGNS.map((d) => { const y = carbonPriceDesign(d.id, price); return { ...d, ...y[1], total: y.reduce((a, r) => a + r.credited, 0) }; }), [price]);
  const big = (n: number) => (n >= 1e9 ? `€${(n / 1e9).toFixed(1)}bn` : m(n));
  const all = rows[2], ccts = rows[1];
  return (
    <Exhibit n={1} title={price === 0 ? "With no carbon price in India there is nothing to credit" : `At ${eur(price)} a tonne an export levy earns no EU credit, CCTS earns about ${m(ccts.credited)} a year, and a price on all steel costs ${big(all.paid)} to earn ${m(all.credited)}`}
      subtitle="Three designs at the same carbon price, in 2027: what Indian industry would pay at home, and what the EU would take off the CBAM bill"
      source={<>Implementing Reg. (EU) 2026/2498, Arts. 7 and 9 and recital 13; draft CCTS steel notification G.S.R. 517(E), 26 June 2026 ({CCTS_DRAFT.units} units, {CCTS_DRAFT.mtCO2} MtCO₂e, average cut {(CCTS_DRAFT.cut * 100).toFixed(1)}%). EU credit is an upper bound: it covers the steel India can ship inside the quota at the five mills&apos; average verified intensity. All designs are zero in 2026. We cap the credit at the CBAM cost; that cap is our choice, not a rule in the act.</>}
      table={{ columns: ["Design", "Paid in India 2027 € m", "EU credit 2027 € m", "EU credit 2027–34 € m", "Status"], rows: rows.map((r) => [r.name, Math.round(r.paid / 1e6), Math.round(r.credited / 1e6), Math.round(r.total / 1e6), r.statusText]) }}
      controls={<div className="max-w-sm text-sm"><Slider label="Indian carbon price (€/tCO₂)" value={price} min={0} max={60} step={1} fmt={(v) => eur(v)} onChange={setPrice} /><p className="text-xs text-ink-3 mt-1">Industry body CII expects Indian credits to open at US$5–10 (about €5–9). None has traded yet.</p></div>}>
      <ul className="grid gap-3 md:grid-cols-3">
        {rows.map((r) => (
          <li key={r.id} className="rounded-lg border border-line p-4 flex flex-col gap-3">
            <p className="flex items-center gap-2 font-semibold"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-sunken text-ink-2"><r.I aria-hidden size={17} /></span>{r.name}</p>
            <dl className="grid grid-cols-2 gap-3">
              <div><dt className="text-xs text-ink-3">Paid in India, a year</dt><dd className="font-cond text-2xl font-semibold tabular-nums text-s2i">{big(r.paid)}</dd></div>
              <div><dt className="text-xs text-ink-3">Credited by the EU</dt><dd className="font-cond text-2xl font-semibold tabular-nums text-s1i">{m(r.credited)}</dd></div>
            </dl>
            <div className="h-2.5 rounded-full overflow-hidden bg-s2" role="img" aria-label={`${r.paid ? Math.round((r.credited / r.paid) * 100) : 0}% of what is paid in India comes back as an EU credit`}>
              <span className="block h-full bg-s1" style={{ width: `${r.paid ? (r.credited / r.paid) * 100 : 0}%` }} />
            </div>
            <dl className="text-sm space-y-1.5">
              <div><dt className="text-xs text-ink-3">Who pays</dt><dd>{r.who}</dd></div>
              <div><dt className="text-xs text-ink-3">EU view</dt><dd>{r.eu}</dd></div>
            </dl>
            <p className="mt-auto text-xs text-ink-2 border-t border-line pt-2">{r.statusText}</p>
          </li>
        ))}
      </ul>
      <p className="text-xs text-ink-2 mt-3">Blue: the part the EU gives back. Orange: the part Indian industry carries. Under CCTS most of what plants pay goes to other Indian plants.</p>
    </Exhibit>
  );
}

export function Radar() {
  const [year, setYear] = useState(2028);
  const [adopted, setAdopted] = useState(true);
  const rows = useMemo(() => downstreamRows(year, adopted), [year, adopted]);
  const clusters = useMemo(() => clusterExposure(rows).slice(0, 10), [rows]);
  const tot = (k: "v" | "df", st?: string) => rows.filter((r) => !st || r.status === st).reduce((a, r) => a + r[k], 0);
  const maxPct = Math.max(...rows.map((r) => r.pctValue), 0.01);
  const maxCl = Math.max(...clusters.map((c) => c.inScope + c.agreed), 1);
  const controls = (
    <div className="flex flex-wrap gap-6 items-end text-sm">
      <div className="w-56"><Slider label="Year" value={year} min={2026} max={2034} step={1} fmt={String} onChange={setYear} /></div>
      <label className="flex items-center gap-2"><input type="checkbox" checked={adopted} onChange={(e) => setAdopted(e.target.checked)} /> Assume the downstream extension is adopted from 2028 <LawBadge status="agreed" /></label>
    </div>
  );
  return (
    <>
      <Exhibit n={2} title={`In ${year}, engineering goods already in CBAM cost ${m(tot("df", "inScope"))} a year on defaults (${m(tot("v", "inScope"))} verified)${adopted && year >= 2028 ? `; the agreed 2028 extension would add up to ${m(tot("df", "agreed"))}` : ""}`}
        subtitle="Downstream radar: EU imports from India in 2025 by heading, with the yearly CBAM cost before pass-through. The agreed extension is not adopted, so its figures are an upper bound"
        source="Eurostat Comext DS-045409, 2025; official defaults and benchmarks per heading (Implementing Regs. (EU) 2026/1740 and 2025/2620). Verified intensities (steel 2.2, aluminium 1.8) and metal shares are grade D. The extension covers 417 tariff lines (Council doc. 16912/26), often only part of a heading, and has no default values yet, so whole headings are priced at hot-rolled steel's values."
        table={{ columns: ["HS", "Product", "EU imports € m", "Status", "Cluster", "CBAM/yr verified €", "CBAM/yr defaults €", "% of value"], rows: rows.map((r) => [r.hs, r.product, Math.round(r.eurM), r.status === "inScope" ? "In scope (law)" : "Agreed for 2028", r.cluster, Math.round(r.v), Math.round(r.df), `${(r.pctValue * 100).toFixed(1)}%`]) }}
        controls={controls}>
        <ul className="flex flex-wrap gap-4 text-xs text-ink-2 mb-2" aria-label="Legend">
          <li className="inline-flex items-center gap-1.5"><Lock aria-hidden size={13} className="text-s1i" /><span aria-hidden className="inline-block h-2.5 w-3.5 rounded-sm bg-s1" />Already in CBAM (law)</li>
          <li className="inline-flex items-center gap-1.5"><Clock aria-hidden size={13} className="text-s2i" /><span aria-hidden className="inline-block h-2.5 w-3.5 rounded-sm bg-s2" />Agreed for 2028, not adopted</li>
          <li>Box size = EU imports from India, 2025, €</li>
        </ul>
        <TreemapChart height={320} fmt={eurM}
          items={rows.map((d) => ({ name: `${d.hs} ${d.product.split(" (")[0].split(",")[0]}`, size: d.eurM, color: d.status === "inScope" ? "#2a78d6" : "#e8590c", sub: d.status === "inScope" ? "in scope" : "2028" }))} />
        <div tabIndex={0} role="region" aria-label="Downstream headings" className="relative overflow-x-auto mt-5">
          <table className="w-full text-sm min-w-[860px]">
            <thead className="text-left text-xs text-ink-3"><tr>{["HS", "Product", "EU imports 2025", "Status", "MSME cluster", "CBAM/yr verified", "on defaults", "Share of import value (defaults)"].map((h) => <th key={h} className="py-2 pr-3 font-medium whitespace-nowrap">{h}</th>)}</tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.hs} className="border-t border-line">
                  <td className="py-2 pr-3 tabular-nums">{r.hs}</td><td className="pr-3">{r.product}</td><td className="pr-3 tabular-nums">{eurM(r.eurM)}</td>
                  <td className="pr-3 whitespace-nowrap">{r.status === "inScope" ? <span className="inline-flex items-center gap-1 text-xs text-s1i"><Lock aria-hidden size={12} />In scope</span> : <span className="inline-flex items-center gap-1 text-xs text-s2i"><Clock aria-hidden size={12} />2028, agreed</span>}</td>
                  <td className="pr-3 text-ink-2">{r.cluster}</td>
                  <td className="pr-3 tabular-nums">{r.live ? m(r.v) : "–"}</td><td className="pr-3 tabular-nums">{r.live ? m(r.df) : "–"}</td>
                  <td className="pr-3">{r.live ? <span className="flex items-center gap-2"><span className="h-2 rounded-sm bg-s2" style={{ width: `${(r.pctValue / maxPct) * 80}px` }} aria-hidden /><span className="tabular-nums">{pct(r.pctValue)}</span></span> : "–"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Exhibit>

      <Takeaway>{`${clusters[0]?.cluster} and ${clusters[1]?.cluster} carry the most CBAM on defaults in ${year}: shared verification desks and mill data should start there.`}</Takeaway>
      <Exhibit n={3} title={`${clusters.slice(0, 3).map((c) => c.cluster).join(", ")} are the most exposed engineering hubs in ${year}`}
        subtitle="Annual CBAM on India's default values by engineering hub (MSME clusters and states as listed in the trade data), € million; each heading's cost is split equally across the hubs it lists"
        source="Downstream radar above; cluster attribution is an analyst mapping of HS headings to known MSME clusters (grade D)."
        table={{ columns: ["Cluster", "In scope € m", "Agreed € m", "Headings"], rows: clusters.map((c) => [c.cluster, +(c.inScope / 1e6).toFixed(1), +(c.agreed / 1e6).toFixed(1), c.headings.join(", ")]) }}>
        <ul className="space-y-2">
          {clusters.map((c) => (
            <li key={c.cluster} className="grid grid-cols-[150px_1fr_80px] sm:grid-cols-[180px_1fr_90px] items-center gap-3 text-sm">
              <span className="inline-flex items-center gap-1.5"><Users aria-hidden size={14} className="text-s3i shrink-0" />{c.cluster}</span>
              <span className="flex h-5 rounded overflow-hidden bg-sunken" role="img" aria-label={`${c.cluster}: ${m(c.inScope)} in scope, ${m(c.agreed)} from 2028`}>
                <span className="bg-s1" style={{ width: `${(c.inScope / maxCl) * 100}%` }} />
                <span className="bg-s2" style={{ width: `${(c.agreed / maxCl) * 100}%` }} />
              </span>
              <span className="tabular-nums text-right">{m(c.inScope + c.agreed)}<span className="block text-[11px] text-ink-3">{c.headings.length} heading{c.headings.length > 1 ? "s" : ""}</span></span>
            </li>
          ))}
        </ul>
      </Exhibit>
    </>
  );
}

function FormulaRow({ I, label, tone, kg, certs, price, perUnit, unitPrice }: { I: LucideIcon; label: string; tone: string; kg: number; certs: number; price: number; perUnit: number; unitPrice: number }) {
  const chip = (SI: LucideIcon, v: string, l: string) => (
    <span className="inline-flex items-center gap-1.5 rounded-md bg-sunken px-2 py-1"><SI aria-hidden size={14} className="text-ink-3" /><span className="font-semibold tabular-nums">{v}</span><span className="text-[11px] text-ink-3">{l}</span></span>
  );
  const op = (o: string) => <span aria-hidden className="text-ink-3">{o}</span>;
  return (
    <div className="rounded-lg border border-line p-3">
      <p className="text-sm font-medium inline-flex items-center gap-1.5" style={{ color: `var(--${tone}i)` }}><I aria-hidden size={15} />{label}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
        {chip(Weight, `${kg.toFixed(2)} kg`, "steel in the part")}{op("×")}
        {chip(Flame, `${certs.toFixed(2)} t/t`, "CO₂ charged per t of steel")}{op("=")}
        {chip(Flame, `${(kg * certs).toFixed(2)} kg`, "CO₂ charged")}{op("×")}
        {chip(Euro, `${eur(price)}/t`, "certificate price")}{op("=")}
        <span className="font-cond text-2xl font-semibold tabular-nums" style={{ color: `var(--${tone}i)` }}>{eur(perUnit, 2)}</span><span className="text-ink-3 text-xs">per unit</span>
      </div>
      <div className="mt-2 flex items-center gap-2 text-xs">
        <span className="h-2 flex-1 rounded-full bg-sunken overflow-hidden" aria-hidden><span className="block h-full" style={{ width: `${Math.min(100, (perUnit / unitPrice) * 100)}%`, background: `var(--${tone})` }} /></span>
        <span className="tabular-nums w-40 text-right">{pct(perUnit / unitPrice)} of the export price</span>
      </div>
    </div>
  );
}

export function MsmeCalc() {
  const [weight, setWeight] = useState(2.5);
  const [share, setShare] = useState(0.9);
  const [unitPrice, setUnitPrice] = useState(12);
  const [intensity, setInt] = useState(2.4);
  const [year, setYear] = useState(2028);
  const P = priceIn(year, S.basePrice, S.growth), F = cbamFactor(year), B = PRODUCTS.steel.benchmarks[0].value;
  const certsV = Math.max(0, intensity - F * B), certsD = Math.max(0, PRODUCTS.steel.defaultValue.value * (1 + defaultMarkup(year)) - F * B);
  const v = downstreamCostPerUnit(weight, share, certsV, P), d = downstreamCostPerUnit(weight, share, certsD, P);
  return (
    <Exhibit n={4} title={`A ${weight.toFixed(1)} kg steel part costs ${eur(v, 2)} in CBAM with verified mill data and ${eur(d, 2)} on India's default: ${(d / Math.max(v, 1e-9)).toFixed(1)}× more`}
      subtitle="MSME calculator: for a Ludhiana fastener maker or a Rajkot casting shop, the steel content priced at your mill's verified intensity vs India's default value"
      source="Free-allocation benchmark: BF-BOF hot-rolled value as a proxy (downstream benchmarks will be set per good if the extension is adopted). Default 4.28 tCO₂/t plus the year's mark-up."
      controls={
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Slider label="Unit weight (kg)" value={weight} min={0.1} max={50} step={0.1} fmt={(x) => x.toFixed(1)} onChange={setWeight} />
          <Slider label="Steel share of weight" value={share} min={0.1} max={1} step={0.05} fmt={pct} onChange={setShare} />
          <Slider label="Export price per unit (€)" value={unitPrice} min={1} max={500} step={1} fmt={(x) => eur(x)} onChange={setUnitPrice} />
          <Slider label="Supplier steel intensity (tCO₂/t)" value={intensity} min={0.3} max={4} step={0.05} fmt={(x) => x.toFixed(2)} onChange={setInt} />
          <Slider label="Year" value={year} min={2026} max={2034} step={1} fmt={String} onChange={setYear} />
        </div>
      }>
      <div className="grid gap-3">
        <p className="text-xs text-ink-3 inline-flex items-center gap-1.5"><Package aria-hidden size={14} />Per unit exported to the EU, {year}</p>
        <FormulaRow I={ShieldCheck} label="With your mill's verified data" tone="s1" kg={weight * share} certs={certsV} price={P} perUnit={v} unitPrice={unitPrice} />
        <FormulaRow I={TriangleAlert} label="On India's default value + mark-up" tone="s2" kg={weight * share} certs={certsD} price={P} perUnit={d} unitPrice={unitPrice} />
        <p className="rounded-lg border-l-4 border-s3 bg-sunken px-3 py-2 text-sm inline-flex items-start gap-2"><ShieldCheck aria-hidden size={16} className="mt-0.5 text-s3i shrink-0" />Ask your steel supplier for its verified CBAM emissions per tonne. It is the single cheapest way for an MSME to cut this cost.</p>
      </div>
    </Exhibit>
  );
}
