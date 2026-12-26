"use client";

import { useState } from "react";
import { Anchor, Ban, Banknote, CalendarClock, ChevronDown, CircleCheck, Euro, FileCheck, Flame, HandCoins, Package, Scale, Tag, TriangleAlert, Warehouse, type LucideIcon } from "lucide-react";
import { Exhibit } from "@/components/consulting/Exhibit";
import { Waterfall } from "@/components/consulting/charts";
import { Slider } from "@/components/ui";
import { LawBadge } from "@/components/visual/indicators";
import { cbamFactor, PRICE_BASIS } from "@/lib/cbam";
import { FX } from "@/lib/data";
import { atRisk, BOOK, cashCalendar, coverForLimit, crore, deskPrice, explain, hedgeValue, holding, INR_HIGH_2026, LIFECYCLE, owed, position, STRESS, valueAtRisk, type HoldingRule, type ImportYear } from "@/lib/desk";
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

// Two or three buttons, one pressed.
function Switch<T extends string | number>({ label, options, value, onChange }: { label: string; options: [T, string][]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="inline-flex flex-wrap rounded-md border border-line p-0.5 text-sm" role="group" aria-label={label}>
      {options.map(([k, t]) => (
        <button key={k} type="button" aria-pressed={value === k} onClick={() => onChange(k)} className={`rounded-[5px] px-3 py-1 ${value === k ? "bg-ink text-bg" : "text-ink-2 hover:text-ink"}`}>{t}</button>
      ))}
    </div>
  );
}

const LIFE_ICON: Record<(typeof LIFECYCLE)[number]["id"], LucideIcon> = { land: Anchor, price: Tag, hold: Warehouse, surrender: FileCheck, refund: HandCoins, cancel: Ban };
export function DeskLifecycle() {
  const [year, setYear] = useState<ImportYear>(2027);
  return (
    <Exhibit level={3} n={1} title="The life of a CBAM certificate" subtitle="Six steps, with the dates for the year the steel enters the EU"
      so={year === 2026 ? "Certificates left over from 2026 imports are worth nothing after 31 October 2027. Your buyer must count carefully, and late or wrong data from you makes that harder." : "From 2027 the price is open until your buyer purchases. That gap is the risk this page measures."}
      source={<>Regulation (EU) 2023/956, Arts. 4 and 21 to 24, consolidated text. The exact sale and buy-back terms are in Delegated Regulation C(2026) 8367, adopted but not in force.</>}
      controls={<Switch label="Import year" options={[[2026, "2026 imports"], [2027, "2027 imports"]]} value={year} onChange={setYear} />}
      table={{ columns: ["Step", "2026 imports", "2027 imports", "Rule"], rows: LIFECYCLE.map((s) => [s.t, s.d[2026].join(". "), s.d[2027].join(". "), s.art]) }}>
      <ol className="grid gap-y-5 lg:grid-cols-6">
        {LIFECYCLE.map((s, i) => {
          const I = LIFE_ICON[s.id], [when, what] = s.d[year], off = when === "Not required";
          return (
            <li key={s.id} className="relative grid grid-cols-[3rem_1fr] gap-x-4 lg:block lg:pr-4">
              {i < LIFECYCLE.length - 1 && <span aria-hidden className="absolute left-6 top-12 h-[calc(100%-1.75rem)] w-0.5 bg-line lg:left-12 lg:top-6 lg:h-0.5 lg:w-[calc(100%-3rem)]" />}
              <span className={`relative grid h-12 w-12 place-items-center rounded-full ${off ? "border-2 border-line bg-surface text-ink-3" : s.id === "cancel" ? "bg-s2i text-surface" : "bg-ink text-bg"}`}><I aria-hidden size={21} /></span>
              <div className="lg:mt-3">
                <p className="font-semibold leading-tight">{s.t}</p>
                <p className={`mt-1 font-cond text-lg font-semibold leading-tight ${off ? "text-ink-3" : s.id === "cancel" ? "text-s2i" : "text-s1i"}`}>{when}</p>
                <p className="mt-1 text-sm text-ink-2">{what}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </Exhibit>
  );
}

export function DeskCash() {
  const [rule, setRule] = useState<HoldingRule>("force");
  const rows = cashCalendar(rule), cash = (r: (typeof rows)[number]) => r.cost26 + r.cost27;
  const all = cashCalendar("force"), other = cashCalendar("agreed"), max = Math.max(...all.map(cash)), total = rows.reduce((s, r) => s + cash(r), 0);
  const extra = Math.max(0, holding(rule) - owed(2027)) * deskPrice(2027);
  return (
    <Exhibit level={3} n={2} title={`In 2027 your buyer needs ${em(total)} in cash`}
      subtitle={`Latest purchases the law allows, for ${n0(BOOK.tonnes)} t of coil in both 2026 and 2027`}
      so={extra > 0 ? `About ${em(extra)} of this is more than the buyer will owe. It comes back, but not before the 2028 surrender. Offer data that frees that cash, and ask for something in return.` : "With measured data accepted for the test, the buyer holds half of what it will owe and buys the rest in 2028."}
      source={`Computed by the model. 2026 certificates at the average 2026 price of €${deskPrice(2026).toFixed(2)} and bought on the last day; 2027 certificates at €${deskPrice(2027).toFixed(2)}, just enough for each 50% test, counting only certificates bought for 2027 imports. Even shipments. The first test may fall on 30 June instead of 31 March; the cash would then move to June.`}
      controls={<div className="flex flex-wrap items-center gap-3"><Switch label="Which holding rule" options={[["force", RULE.force.label], ["agreed", RULE.agreed.label]]} value={rule} onChange={setRule} /><LawBadge status={rule} /></div>}
      table={{ columns: ["By", "For 2026 imports, certificates", "For 2027 imports, certificates", "Cash, €m, law in force", "Cash, €m, agreed amendment"], rows: all.map((r, i) => [`${r.date} 2027`, n0(r.for26), n0(r.for27), (cash(r) / 1e6).toFixed(1), (cash(other[i]) / 1e6).toFixed(1)]) }}>
      <Bars max={max} legend={[["For 2026 imports", "var(--neutral)"], ["For 2027 imports", "var(--s1)"]]}
        rows={rows.map((r) => ({ key: r.date, label: r.date, segs: [{ v: r.cost26, c: "var(--neutral)" }, { v: r.cost27, c: "var(--s1)" }], value: em(cash(r)), sub: `${n0(r.for26 + r.for27)} certificates`, aria: `By ${r.date} 2027: ${em(cash(r))} for ${n0(r.for26 + r.for27)} certificates` }))} />
    </Exhibit>
  );
}

// The position, the limit check and the hedge value share one hedge-cover slider.
export function DeskRisk() {
  const [cover, setCover] = useState(0.5), [limit, setLimit] = useState(1), [locked, setLocked] = useState(85);
  const coverSlider = <Slider label="Hedge cover, 2027 to 2029" value={cover} min={0} max={1} step={0.05} fmt={pct} onChange={setCover} />;
  const rows = position(cover), max = Math.max(...rows.map((r) => r.owed));
  const open0 = atRisk(0), open = atRisk(cover), risk = valueAtRisk(open), top = valueAtRisk(open0);
  const inside = risk <= limit * 1e6 + 1, need = Math.ceil(coverForLimit(limit * 1e6) * 100 - 1e-9) / 100;
  const hv = hedgeValue(cover, locked), gain = hv.reduce((s, r) => s + r.value, 0), signed = (n: number) => `${n < 0 ? "−" : n > 0 ? "+" : ""}${em(n)}`;
  const measures: [string, string, string, string][] = [
    ["Open to the carbon price", "Certificates not yet hedged, at today's price path", em(open0), em(open)],
    [`Carbon price up ${pct(STRESS)}`, "The bill rises by", `+${em(STRESS * open0)}`, `${open > 0 ? "+" : ""}${em(STRESS * open)}`],
    [`Carbon price down ${pct(STRESS)}`, "The bill falls by. A hedge gives up this gain too", `−${em(STRESS * open0)}`, `${open > 0 ? "−" : ""}${em(STRESS * open)}`],
    ["Rupee value of the open amount", `At ₹${FX.inr.toFixed(2)} a euro (${FX.date})`, `₹${n0(crore(open0, FX.inr))} crore`, `₹${n0(crore(open, FX.inr))} crore`],
    ["Euro back at its 2026 high", `₹${INR_HIGH_2026.toFixed(2)} a euro, with the carbon price unchanged`, `+₹${n0(crore(open0, INR_HIGH_2026 - FX.inr))} crore`, `${open > 0 ? "+" : ""}₹${n0(crore(open, INR_HIGH_2026 - FX.inr))} crore`],
  ];
  return (
    <>
      <Exhibit level={3} n={4} title={`${em(open0)} is open to the carbon price until someone hedges it`}
        subtitle={`Certificates owed on ${n0(BOOK.tonnes)} t of coil a year, verified at ${BOOK.intensity} t CO₂ a tonne`}
        controls={<div className="max-w-sm">{coverSlider}</div>}
        so="There is nothing left to hedge for 2026, because its price is fixed by the quarter of import. Start with 2027."
        source={`Computed by the model. Price: ${PRICE_BASIS}. 2026 cost assumes even shipments over the four quarters. From 2027 the importer pays the price of the week it buys, not the week the steel lands. Benchmarks after 2026 are provisional.`}
        table={{ columns: ["Import year", "Price, €", "Certificates owed", "Hedged", "Open", "Cost, €m"], rows: rows.map((r) => [String(r.year), r.price.toFixed(2), n0(r.owed), r.fixed ? "Price fixed" : n0(r.hedged), r.fixed ? "0" : n0(r.open), (r.cost / 1e6).toFixed(1)]) }}>
        <Bars max={max} legend={[["Price already fixed", "var(--neutral)"], ["Hedged", "var(--s1)"], ["Open", "var(--s2)"]]}
          rows={rows.map((r) => ({
            key: String(r.year), label: String(r.year),
            segs: r.fixed ? [{ v: r.owed, c: "var(--neutral)" }] : [{ v: r.hedged, c: "var(--s1)" }, { v: r.open, c: "var(--s2)" }],
            value: r.fixed ? "Nothing open" : `${n0(r.open)} open`, sub: `${n0(r.owed)} owed, ${em(r.cost)} in all`,
            aria: r.fixed ? `${r.year}: ${n0(r.owed)} certificates owed, price fixed` : `${r.year}: ${n0(r.owed)} certificates owed, ${n0(r.hedged)} hedged, ${n0(r.open)} open`,
          }))} />
      </Exhibit>

      <Exhibit level={3} n={5} title="Is the risk inside your limit?"
        subtitle="10-day value at risk: in 19 of 20 ten-day periods the bill rises by less than this"
        controls={<div className="grid max-w-2xl gap-x-8 gap-y-3 sm:grid-cols-2">{coverSlider}<Slider label="Most you accept to lose in ten days" value={limit} min={0.2} max={3} step={0.1} fmt={(v) => `€${v.toFixed(1)}m`} onChange={setLimit} /></div>}
        source={`Computed by the model: 95% one-sided, ${pct(DEFAULT_RISK.sigma)} yearly volatility, 252 trading days, all years moving together. ESMA's daily figures give about 24% to 35% a year for 2023 to 2025. The ${pct(STRESS)} is the fall in EU allowance prices from January to March 2026 (ESMA). Exchange rates: ECB daily reference rates, 2026. The limit is yours to set; the ${`€1.0m`} it starts at is only an example. At 100% cover the model shows zero, but a real hedge leaves something behind: futures do not track the certificate price exactly, and tonnes, emissions and the law can change.`}>
        <p role="status" className={`flex items-center gap-3 font-cond text-2xl font-semibold ${inside ? "text-s3i" : "text-s2i"}`}>
          {inside ? <CircleCheck aria-hidden size={26} /> : <TriangleAlert aria-hidden size={26} />}{inside ? `Inside the limit, at ${em(risk)}` : `Over the limit, at ${em(risk)}`}
        </p>
        <div className="relative mt-4 h-8 rounded bg-sunken" role="img" aria-label={`Value at risk ${em(risk)} against a limit of €${limit.toFixed(1)}m; ${em(top)} with no hedge`}>
          <span className={`absolute inset-y-0 left-0 rounded ${inside ? "bg-s3" : "bg-s2"}`} style={{ width: `${(risk / Math.max(top, limit * 1e6)) * 100}%` }} />
          <span aria-hidden className="absolute -inset-y-1.5 w-[3px] rounded bg-ink" style={{ left: `calc(${((limit * 1e6) / Math.max(top, limit * 1e6)) * 100}% - 3px)` }} />
        </div>
        <p className="mt-3 text-[15px]">{need > 0 ? `To stay inside €${limit.toFixed(1)}m, hedge at least ${pct(need)} of 2027 to 2029.` : `Even with no hedge, this book stays inside €${limit.toFixed(1)}m.`} <span className="text-ink-2">The black line is your limit. With no hedge the risk is {em(top)}.</span></p>
        <details className="fold group mt-4 text-sm">
          <summary className="inline-flex items-center gap-1 font-medium text-s1i hover:underline">Stress tests, and the same risk in rupees<ChevronDown aria-hidden size={14} className="transition-transform group-open:rotate-180" /></summary>
          <div className="mt-2 overflow-x-auto" tabIndex={0} role="region" aria-label="Stress tests"><table className="w-full min-w-[520px]">
            <thead className="text-left text-xs text-ink-3"><tr><th className="py-2 pr-3 font-medium">Measure</th><th className="py-2 pr-3 text-right font-medium">No hedge</th><th className="py-2 text-right font-medium">{pct(cover)} cover</th></tr></thead>
            <tbody>{measures.map(([k, t, a, b]) => (
              <tr key={k} className="border-t border-line align-top">
                <th scope="row" className="py-2.5 pr-3 text-left font-medium">{k}<span className="block text-xs font-normal text-ink-3">{t}</span></th>
                <td className="whitespace-nowrap py-2.5 pr-3 text-right font-cond text-lg tabular-nums text-ink-2">{a}</td>
                <td className="whitespace-nowrap py-2.5 text-right font-cond text-lg font-semibold tabular-nums">{b}</td>
              </tr>
            ))}</tbody>
          </table></div>
        </details>
      </Exhibit>

      <Exhibit level={3} n={6} title={gain === 0 ? "No hedge, so no gain or loss" : `The hedge is ${gain > 0 ? "worth" : "losing"} ${em(gain)}`}
        subtitle="Mark-to-market: hedged certificates × (model price − the price you locked)"
        controls={<div className="grid max-w-2xl gap-x-8 gap-y-3 sm:grid-cols-2">{coverSlider}<Slider label="Price you locked, all years" value={locked} min={70} max={110} step={1} fmt={(v) => `€${v}`} onChange={setLocked} /></div>}
        so="A hedge that shows a loss has not failed. The bill on those same certificates has fallen by as much."
        source={`Computed by the model against its own price path (${PRICE_BASIS}). Undiscounted, before fees, and it assumes the hedge follows the certificate price exactly.`}
        table={{ columns: ["Import year", "Model price, €", "Locked price, €", "Certificates hedged", "Gain or loss, €m"], rows: hv.map((r) => [String(r.year), r.price.toFixed(2), locked, n0(r.hedged), signed(r.value)]) }}>
        <ul className="divide-y divide-line">
          {hv.map((r) => (
            <li key={r.year} className="grid grid-cols-[3.5rem_1fr_auto] items-baseline gap-4 py-2.5">
              <span className="font-medium">{r.year}</span>
              <span className="text-sm text-ink-2">Market €{r.price.toFixed(2)}, locked €{locked}, on {n0(r.hedged)} certificates</span>
              <strong className={`font-cond text-xl tabular-nums ${r.value > 0 ? "text-s3i" : r.value < 0 ? "text-s2i" : ""}`}>{signed(r.value)}</strong>
            </li>
          ))}
        </ul>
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
    <Exhibit level={3} n={3} title={`Under today's rule your buyer over-holds by ${n0(extra)} certificates`} so={`An agreed change would let measured 2026 emissions cut the year-end holding by ${n0(gap)} certificates, about ${em(gap * deskPrice(2027))} of cash. Parliament votes in April 2027.`}
      subtitle={`Certificates an importer must hold at each 2027 quarter-end, for ${n0(BOOK.tonnes)} t of Indian coil arriving evenly through the year`}
      source={<>Regulation (EU) 2023/956, Art. 22(2); <a className="underline underline-offset-2" href="https://data.consilium.europa.eu/doc/document/ST-16912-2026-INIT/en/pdf">Council document 16912/26</a>, Art. 1(13); certificates valued at €{deskPrice(2027).toFixed(2)}. We count only certificates bought for 2027 imports and assume the mill&apos;s 2026 and 2027 emissions are the same.</>}
      controls={
        <div className="flex flex-wrap items-center gap-3">
          <Switch label="Which holding rule" options={[["force", RULE.force.label], ["agreed", RULE.agreed.label]]} value={rule} onChange={setRule} />
          <LawBadge status={rule} /><span className="text-sm text-ink-2">{RULE[rule].basis}</span>
        </div>
      }
      table={{ columns: ["Quarter-end 2027", "Law in force", "Agreed amendment", "Owed in the end on the same imports"], rows: QUARTERS.map((q, i) => { const t = (BOOK.tonnes * (i + 1)) / 4; return [q, n0(holding("force", t)), n0(holding("agreed", t)), n0(owed(2027, t))]; }) }}>
      <Bars max={holding("force")} legend={[["Within what will be owed", "var(--s1)"], ["More than will be owed", "var(--s2)"], ["Owed in the end on the imports so far", "var(--ink)"]]}
        rows={QUARTERS.map((q, i) => {
          const t = (BOOK.tonnes * (i + 1)) / 4, h = holding(rule, t), o = owed(2027, t);
          return { key: q, label: q, segs: [{ v: Math.min(h, o), c: "var(--s1)" }, { v: h - o, c: "var(--s2)" }], mark: o, value: `${n0(h)} to hold`, sub: `${n0(o)} owed in the end`, aria: `${q} 2027: hold ${n0(h)} certificates; ${n0(o)} owed in the end on the same imports` };
        })} />
      <p className="mt-4 max-w-[80ch] text-sm text-ink-2">The first test date is not clear. The Commission&apos;s Q&amp;A lists 31 March. Article 22(2a) reads as 30 June for an importer that passes 50 tonnes in the first quarter.</p>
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
    <Exhibit level={3} n={9} title="Cutting emissions by 0.2 t pays for every other increase" so="Track these four drivers separately. Only two of them, tonnes and emissions, are yours to control."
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
