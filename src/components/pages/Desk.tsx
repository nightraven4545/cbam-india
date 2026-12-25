"use client";

import { useState } from "react";
import { Banknote, CalendarClock, Euro, Flame, Package, Scale } from "lucide-react";
import { Exhibit } from "@/components/consulting/Exhibit";
import { Waterfall } from "@/components/consulting/charts";
import { Slider } from "@/components/ui";
import { LawBadge } from "@/components/visual/indicators";
import { cbamFactor, PRICE_BASIS } from "@/lib/cbam";
import { atRisk, BOOK, deskPrice, explain, holding, owed, position, STRESS, valueAtRisk, type HoldingRule } from "@/lib/desk";
import { DEFAULT_RISK } from "@/lib/risk";

const n0 = (n: number) => Math.round(n).toLocaleString("en-GB");
const em = (n: number) => `€${(Math.abs(n) / 1e6).toFixed(1)}m`;
const pct = (n: number) => `${Math.round(n * 100)}%`;

// One horizontal bar per row, on a shared scale, with an optional marker.
interface Seg { v: number; c: string }
interface Row { key: string; label: string; segs: Seg[]; mark?: number; value: string; sub: string; aria: string }
function Bars({ rows, max, legend }: { rows: Row[]; max: number; legend: [string, string][] }) {
  return (
    <div>
      <ul className="space-y-3">
        {rows.map((r) => (
          <li key={r.key} className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-1 text-sm sm:grid-cols-[110px_1fr_210px]">
            <span className="font-medium">{r.label}</span>
            <span className="text-right tabular-nums sm:order-3 sm:text-left"><strong className="font-cond text-base">{r.value}</strong><span className="block text-xs text-ink-3">{r.sub}</span></span>
            <span role="img" aria-label={r.aria} title={r.aria} className="relative col-span-2 flex h-6 gap-0.5 rounded bg-sunken sm:col-span-1">
              {r.segs.filter((s) => s.v > 0).map((s) => <span key={s.c} className="h-full rounded-sm" style={{ width: `${(s.v / max) * 100}%`, background: s.c }} />)}
              {r.mark !== undefined && <span aria-hidden className="absolute -inset-y-1 w-0.5 bg-ink" style={{ left: `${(r.mark / max) * 100}%` }} />}
            </span>
          </li>
        ))}
      </ul>
      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-2" aria-label="Legend">
        {legend.map(([t, c]) => <li key={t} className="inline-flex items-center gap-1.5"><span aria-hidden className={c === "var(--ink)" ? "inline-block h-3 w-0.5" : "inline-block h-2.5 w-4 rounded-sm"} style={{ background: c }} />{t}</li>)}
      </ul>
    </div>
  );
}

// Exhibits 1 and 2 share one hedge-cover slider.
export function DeskRisk() {
  const [cover, setCover] = useState(0.5);
  const slider = <div className="max-w-sm"><Slider label="Hedge cover, 2027 to 2029" value={cover} min={0} max={1} step={0.05} fmt={pct} onChange={setCover} /></div>;
  const rows = position(cover), max = Math.max(...rows.map((r) => r.owed));
  const open0 = atRisk(0), open = atRisk(cover);
  const measures: [string, string, string, string][] = [
    ["Open to the carbon price", "Certificates not yet hedged, at today's price path", em(open0), em(open)],
    ["10-day value at risk", "In 19 of 20 ten-day periods the bill rises by less than this", em(valueAtRisk(open0)), em(valueAtRisk(open))],
    [`Carbon price up ${pct(STRESS)}`, "The bill rises by", `+${em(STRESS * open0)}`, `${open > 0 ? "+" : ""}${em(STRESS * open)}`],
    [`Carbon price down ${pct(STRESS)}`, "The bill falls by. A hedge gives up this gain too", `−${em(STRESS * open0)}`, `${open > 0 ? "−" : ""}${em(STRESS * open)}`],
  ];
  return (
    <>
      <Exhibit n={1} title={`2026 is fixed; 2027 to 2029 leave ${em(open0)} open to the carbon price until someone hedges it`}
        subtitle={`CBAM certificates owed on ${n0(BOOK.tonnes)} t of hot-rolled coil a year, verified at ${BOOK.intensity} t CO₂ a tonne`}
        controls={slider}
        source={`Computed by the model. Price: ${PRICE_BASIS}. 2026 cost assumes even shipments over the four quarters. Benchmarks after 2026 are provisional.`}
        table={{ columns: ["Import year", "Price, €", "Certificates owed", "Hedged", "Open", "Cost, €m"], rows: rows.map((r) => [String(r.year), r.price.toFixed(2), n0(r.owed), r.fixed ? "Price fixed" : n0(r.hedged), r.fixed ? "0" : n0(r.open), (r.cost / 1e6).toFixed(1)]) }}>
        <Bars max={max} legend={[["Price already fixed", "var(--neutral)"], ["Hedged", "var(--s1)"], ["Open", "var(--s2)"]]}
          rows={rows.map((r) => ({
            key: String(r.year), label: String(r.year),
            segs: r.fixed ? [{ v: r.owed, c: "var(--neutral)" }] : [{ v: r.hedged, c: "var(--s1)" }, { v: r.open, c: "var(--s2)" }],
            value: r.fixed ? "Nothing open" : `${n0(r.open)} open`, sub: `${n0(r.owed)} owed, ${em(r.cost)} in all`,
            aria: r.fixed ? `${r.year}: ${n0(r.owed)} certificates owed, price fixed` : `${r.year}: ${n0(r.owed)} certificates owed, ${n0(r.hedged)} hedged, ${n0(r.open)} open`,
          }))} />
        <p className="mt-4 max-w-[80ch] text-sm text-ink-2">Goods imported in 2026 pay the average price of their import quarter, so a hedge has nothing left to protect. From 2027 the price changes every week. The importer pays the price on the day it buys the certificate, not the day the steel lands, so the risk stays open until that purchase.</p>
      </Exhibit>

      <Exhibit n={2} title={`One ten-day period in 20 adds ${em(valueAtRisk(open0))} or more to the bill with no hedge, and ${open > 0 ? `${em(valueAtRisk(open))} or more` : "nothing"} at ${pct(cover)} cover`}
        subtitle="Price risk on the 2027 to 2029 certificates, before and after the hedge" controls={slider}
        source={`Computed by the model: 95% one-sided, ${pct(DEFAULT_RISK.sigma)} yearly volatility, 252 trading days, all years moving together. ESMA's daily figures give about 24% to 35% a year for 2023 to 2025. The ${pct(STRESS)} is the fall in EU allowance prices from January to March 2026 (ESMA).`}>
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-ink-3"><tr><th className="py-2 pr-3 font-medium">Measure</th><th className="py-2 pr-3 text-right font-medium">No hedge</th><th className="py-2 text-right font-medium">{pct(cover)} cover</th></tr></thead>
          <tbody>{measures.map(([k, d, a, b]) => (
            <tr key={k} className="border-t border-line align-top">
              <th scope="row" className="py-2.5 pr-3 text-left font-medium">{k}<span className="block text-xs font-normal text-ink-3">{d}</span></th>
              <td className="whitespace-nowrap py-2.5 pr-3 text-right font-cond text-lg tabular-nums text-ink-2">{a}</td>
              <td className="whitespace-nowrap py-2.5 text-right font-cond text-lg font-semibold tabular-nums">{b}</td>
            </tr>
          ))}</tbody>
        </table>
        <p className="mt-4 max-w-[80ch] text-sm text-ink-2">At 100% cover the model shows zero. A real hedge leaves something behind: futures do not track the certificate price exactly, and the tonnes, the measured emissions and the law can all change after you hedge.</p>
      </Exhibit>
    </>
  );
}

const RULE: Record<HoldingRule, { label: string; basis: string }> = {
  force: { label: "Law in force", basis: "Based on EU default values, even for a mill with measured data" },
  agreed: { label: "Agreed amendment", basis: "Importers may use measured 2026 emissions, even while verification is pending" },
};
const QUARTERS = ["31 March", "30 June", "30 September", "31 December"];

export function DeskHolding() {
  const [rule, setRule] = useState<HoldingRule>("force");
  const gap = holding("force") - holding("agreed"), extra = holding("force") - owed(2027);
  return (
    <Exhibit n={3} title={`An agreed rule change would let measured 2026 emissions cut the year-end 2027 holding by ${n0(gap)} certificates, about ${em(gap * deskPrice(2027))} of cash`}
      subtitle={`Certificates an importer must hold at each 2027 quarter-end, for ${n0(BOOK.tonnes)} t of Indian coil arriving evenly through the year`}
      source={<>Regulation (EU) 2023/956, Art. 22(2); <a className="underline underline-offset-2" href="https://data.consilium.europa.eu/doc/document/ST-16912-2026-INIT/en/pdf">Council document 16912/26</a>, Art. 1(13); certificates valued at €{deskPrice(2027).toFixed(2)}. We count only certificates bought for 2027 imports and assume the mill&apos;s 2026 and 2027 emissions are the same.</>}
      controls={
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex flex-wrap rounded-md border border-line p-0.5 text-sm" role="group" aria-label="Which holding rule">
            {(["force", "agreed"] as const).map((k) => (
              <button key={k} type="button" aria-pressed={rule === k} onClick={() => setRule(k)} className={`rounded-[5px] px-3 py-1 ${rule === k ? "bg-ink text-bg" : "text-ink-2 hover:text-ink"}`}>{RULE[k].label}</button>
            ))}
          </div>
          <LawBadge status={rule} /><span className="text-sm text-ink-2">{RULE[rule].basis}</span>
        </div>
      }
      table={{ columns: ["Quarter-end 2027", "Law in force", "Agreed amendment", "Owed in the end on the same imports"], rows: QUARTERS.map((q, i) => { const t = (BOOK.tonnes * (i + 1)) / 4; return [q, n0(holding("force", t)), n0(holding("agreed", t)), n0(owed(2027, t))]; }) }}>
      <Bars max={holding("force")} legend={[["Within what will be owed", "var(--s1)"], ["More than will be owed", "var(--s2)"], ["Owed in the end on the imports so far", "var(--ink)"]]}
        rows={QUARTERS.map((q, i) => {
          const t = (BOOK.tonnes * (i + 1)) / 4, h = holding(rule, t), o = owed(2027, t);
          return { key: q, label: q, segs: [{ v: Math.min(h, o), c: "var(--s1)" }, { v: h - o, c: "var(--s2)" }], mark: o, value: `${n0(h)} to hold`, sub: `${n0(o)} owed in the end`, aria: `${q} 2027: hold ${n0(h)} certificates; ${n0(o)} owed in the end on the same imports` };
        })} />
      <div className="mt-4 grid gap-x-8 gap-y-3 text-sm text-ink-2 md:grid-cols-2">
        <p>Under the law in force, an importer of this coil ends 2027 holding {n0(extra)} more certificates than it will owe, about {em(extra * deskPrice(2027))}. It can sell them back at the price it paid, on request by 31 October 2028. The money comes back, but it is tied up until then. A mill whose data frees that cash can ask for something in return.</p>
        <p>The first test date is not clear. The Commission&apos;s Q&amp;A lists 31 March. Article 22(2a) gives an importer until the end of the quarter after the one in which it passes 50 tonnes, which reads as 30 June. The amendment still needs Parliament&apos;s vote, expected in April 2027, so the old rule may cover the first test.</p>
      </div>
    </Exhibit>
  );
}

const TO = { year: 2028, tonnes: 110_000, intensity: 2 };
export function DeskExplain() {
  const x = explain({ year: 2027, ...BOOK }, TO);
  const steps = [
    { label: "2027 bill", value: x.from, total: true }, { label: "Carbon price", value: x.price }, { label: "Tonnes", value: x.volume },
    { label: "Emissions", value: x.intensity }, { label: "Free allocation", value: x.policy }, { label: "2028 bill", value: x.to, total: true },
  ];
  const why = ["", `€${deskPrice(2027).toFixed(2)} to €${deskPrice(2028).toFixed(2)}`, `${n0(BOOK.tonnes)} t to ${n0(TO.tonnes)} t (our example)`, `${BOOK.intensity} t to ${TO.intensity.toFixed(1)} t of CO₂ per tonne (our example)`, `The free share of the benchmark falls from ${pct(cbamFactor(2027))} to ${pct(cbamFactor(2028))}`, ""];
  return (
    <Exhibit n={6} title="Cutting 0.2 t of CO₂ a tonne pays for 10% more steel, a higher price and less free allocation together"
      subtitle="Why the example mill's CBAM bill changes from 2027 to 2028"
      source={`Computed by the model, one change at a time in the order shown, so the steps add up exactly. Another order would move small amounts between steps. Price: ${PRICE_BASIS}.`}
      table={{ columns: ["Step", "€m", "What changes"], rows: steps.map((s, i) => [s.label, (s.value / 1e6).toFixed(2), why[i]]) }}>
      <Waterfall steps={steps} fmt={(n) => (n < 0 ? "−" : "") + em(n)} height={340} icons={{ "2027 bill": CalendarClock, "Carbon price": Banknote, Tonnes: Package, Emissions: Flame, "Free allocation": Scale, "2028 bill": Euro }} />
      <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
        {steps.map((s, i) => why[i] && <div key={s.label} className="border-t border-line pt-2"><dt className="font-medium">{s.label}</dt><dd className="text-ink-2">{why[i]}</dd></div>)}
      </dl>
    </Exhibit>
  );
}
