import Link from "next/link";
import { PageHeader, Panel } from "@/components/consulting/core";
import { Exhibit } from "@/components/consulting/Exhibit";
import { Ticker } from "@/components/consulting/Ticker";
import CliffChart from "@/components/pages/CliffChart";
import MiniWaterfall from "@/components/pages/MiniWaterfall";
import { GROUPS, billByYear, quotaRows } from "@/lib/india";
import { PRICE_BASIS } from "@/lib/cbam";
import { RangeTests } from "@/components/pages/IndiaCharts";
import { facts } from "@/lib/storyline";
import { faq } from "@/lib/faq";
import { DirectIcon, VerifiedIcon, EuroIcon } from "@/components/visual/icons";
import { ArrowRight, ChevronDown, Clock, Compass, Factory, FileText, Flame, Handshake, Landmark, Ship, ShieldCheck, SlidersHorizontal, type LucideIcon } from "lucide-react";
import { Scorecard } from "@/components/consulting/exhibits";
import { SCORECARD_RULES, scorecard } from "@/lib/exhibits";

type Rec = { I: LucideIcon; title: string; body: string; value: string; unit: string; when: string; owner: string; href: string };
const OWNER_I: Record<string, LucideIcon> = { Producers: Factory, Government: Landmark };

// One recommendation: priority badge, icon, the move, its value, timing and owner.
function RecCard({ r, i, hero }: { r: Rec; i: number; hero: boolean }) {
  const O = OWNER_I[r.owner] ?? Factory;
  return (
    <li className={`relative flex flex-col rounded-xl p-5 sm:p-6 ${hero ? "on-dark md:col-span-2 bg-masthead text-on-dark" : "border border-line bg-surface"}`}>
      <div className="flex items-start gap-4">
        <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${hero ? "bg-white/10 text-on-dark-accent" : "bg-sunken text-s1i"}`}><r.I aria-hidden size={22} /></span>
        <div className="min-w-0 flex-1">
          <p className={`text-xs font-semibold uppercase tracking-wide ${hero ? "text-on-dark-accent" : "text-ink-3"}`}>Priority {i + 1}</p>
          <h3 className={`font-cond font-semibold leading-snug mt-0.5 ${hero ? "text-2xl" : "text-xl"}`}>{r.title}</h3>
          <p className={`mt-1.5 max-w-[70ch] ${hero ? "text-on-dark-2" : "text-ink-2"}`}>{r.body}</p>
        </div>
        <div className="hidden sm:block text-right shrink-0">
          <p className={`font-cond font-semibold leading-none ${hero ? "text-4xl text-on-dark" : "text-2xl text-s3i"}`}>{r.value}</p>
          <p className={`text-xs mt-1 max-w-[16ch] ml-auto ${hero ? "text-on-dark-2" : "text-ink-3"}`}>{r.unit}</p>
        </div>
      </div>
      <div className="mt-auto pt-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className={`sm:hidden font-cond text-lg font-semibold mr-1 ${hero ? "" : "text-s3i"}`}>{r.value} <span className="font-sans text-xs font-normal">{r.unit}</span></span>
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 ${hero ? "bg-white/10" : "bg-sunken text-ink-2"}`}><Clock aria-hidden size={13} />{r.when}</span>
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 ${hero ? "bg-white/10" : "bg-sunken text-ink-2"}`}><O aria-hidden size={13} />{r.owner}</span>
          <Link href={r.href} className={`ml-auto inline-flex items-center gap-1 font-medium ${hero ? "text-on-dark-accent" : "text-s1i"} hover:underline`}>See the evidence<ArrowRight aria-hidden size={14} /></Link>
        </div>
      </div>
    </li>
  );
}

export default function Summary() {
  const f = facts();
  const { eur, m, bn, bn0, pct } = f.fmt;
  const bill = billByYear(), late = bill.filter((r) => r.year > 2029).reduce((a, r) => a + r.total, 0) / f.india.base;
  const y = (n: number) => f.flat.find((r) => r.year === n)!;
  const sc = scorecard();
  const reds = sc.map((r) => ({ name: r.p.name, n: Object.values(r.cells).filter((c) => c.level === "red").length })).sort((a, b) => b.n - a.n)[0];
  const q = quotaRows(), first = q[0], last = q[q.length - 1];
  const recs: Rec[] = [
    { I: ShieldCheck, title: "Verify every EU-bound tonne", body: `Verified plant data replaces India's 4.28 t default value. It is the largest saving and it starts with the first tonne. Few verifiers are accredited and the first declarations are due on 30 September 2027, so book one now.`, value: `${eur(f.vas.onDefaults - f.vas.verified)}/t`, unit: "saved, 2026–34 average", when: "By Sep 2027", owner: "Producers", href: "/roadmap" },
    { I: Flame, title: "Cut real emissions", body: `Efficiency pays for itself. Add scrap and biochar and the verified cost falls from ${eur(y(2030).verified)} to ${eur(y(2030).after)} a tonne in 2030. Hydrogen steel does not pay yet: it needs ${eur(f.h2last.price)} a tonne of CO₂ in ${f.h2last.year}, against ${eur(f.path2034)} on our path.`, value: `${eur(f.vas.verified - f.vas.residual)}/t`, unit: "saved, 2026–34 average", when: "2026–29", owner: "Producers", href: "/roadmap#levers" },
    { I: Handshake, title: "Hedge the price and index the contract", body: "From 2027 the certificate price moves every week. Certificates cannot be transferred, so a mill hedges through its contract: index the CBAM share to the certificate price, name the import year, and settle who carries rupee–euro risk.", value: "−29%", unit: "carbon price, January to March 2026", when: "Next contract round", owner: "Producers", href: "/model" },
    { I: Ship, title: "Fill the quotas where CBAM takes least", body: `Quota is fixed by product. On default values in 2027 CBAM takes ${pct(first.share)} of the price of ${first.name.toLowerCase()} and ${pct(last.share)} of the price of ${last.name.toLowerCase()}. Rank products by that share before each quarterly opening.`, value: `${pct(first.share)}–${pct(last.share)}`, unit: "of the price, by product", when: "Every quarter", owner: "Producers", href: "/industry#exhibit-1" },
    { I: Landmark, title: "Finish the carbon market; drop the export levy", body: `The EU gives no credit for a carbon price charged only on exports. India's own market (CCTS) is on the EU's list, but its steel targets are still a draft. Finish them, and use the trade agreement to put better data behind the default value.`, value: `≤ ${m(f.ccts[1])}`, unit: "EU credit under CCTS, 2027–34", when: "2027", owner: "Government", href: "/policy" },
  ];
  const qa = faq();
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: qa.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) };
  return (
    <div>
      <PageHeader step="situation"
        title={`Europe's carbon border could cost about ${bn0(f.india.base)} on Indian steel by 2034 if every tonne stays on default values`}
        lede={<>Tests run from {bn0(f.india.low)} to {bn0(f.india.high)}. It is a ceiling, not a forecast: at over €400 a tonne from 2029, much of this trade would stop. <Link href="/changes" className="underline underline-offset-2 text-on-dark">In October we said €14.7bn. See what changed.</Link></>}>
        <div className="grid gap-px overflow-hidden rounded-[10px] border border-line bg-line sm:grid-cols-3 text-sm">
          {[
            ["Who pays", `EU importers owe the bill by law. If half comes back through lower prices, Indian exporters carry about ${bn(f.india.exporters)}. The half is our assumption; nobody publishes the real share.`],
            ["Why it is so high", `Without verified data the EU charges Indian coil on 4.28 t of CO₂ a tonne, plus up to 30%. We put the five largest mills at 1.9 to 2.7 t.`],
            ["What limits it", "Since July 2026 a 50% duty applies above India's 1.94 million tonne quota. We assume the tonnes above it do not ship."],
          ].map(([k, v]) => (
            <div key={k} className="bg-surface p-4"><p className="font-semibold mb-1">{k}</p><p className="text-ink-2">{v}</p></div>
          ))}
        </div>
      </PageHeader>

      <div className="grid gap-6">
        <Exhibit n={1} title={`The bill climbs from ${bn(bill[0].total)} in 2026 to ${bn(bill[8].total)} in 2034, and ${pct(late)} of it falls after the last market price`}
          subtitle="Yearly CBAM bill on all Indian steel sold to the EU, on default values and inside the quota, by product. Switch to one tonne to see what verified data does"
          source={<>Eurostat Comext DS-045409 (2025 trade, held flat); defaults from Implementing Reg. (EU) 2026/1740; benchmarks from 2025/2620; quota from 2026/2819. Price: {PRICE_BASIS}. Undiscounted; at a 10% rate the total is {bn(f.india.discounted)}. Benchmarks after 2026 are provisional, because the EU has not yet published the 2027 update.</>}
          table={{ columns: ["Year", ...GROUPS, "Total € m", "Coil on defaults €/t", "Coil verified €/t"], rows: bill.map((r, i) => [String(r.year), ...GROUPS.map((g) => Math.round(r.groups[g] / 1e6)), Math.round(r.total / 1e6), Math.round(f.flat[i].defaults), Math.round(f.flat[i].verified)]) }}>
          <CliffChart bill={bill} flat={f.flat} />
        </Exhibit>

        <Panel className="p-5 sm:p-6 grid gap-6 sm:grid-cols-3">
          <div>
            <p className="font-cond text-4xl font-semibold text-s2i leading-none"><Ticker value={f.defaultPerT} prefix="€" suffix="/t" /></p>
            <p className="text-sm text-ink-2 mt-2 flex gap-1.5"><DirectIcon aria-hidden size={16} className="mt-0.5 shrink-0 text-s2i" />CBAM on a tonne of Indian hot-rolled coil in 2026, charged on default values</p>
          </div>
          <div>
            <p className="font-cond text-4xl font-semibold text-s1i leading-none"><Ticker value={f.verifiedPerT} prefix="€" suffix="/t" /></p>
            <p className="text-sm text-ink-2 mt-2 flex gap-1.5"><VerifiedIcon aria-hidden size={16} className="mt-0.5 shrink-0 text-s1i" />The same tonne with verified data, averaged over the five largest mills</p>
          </div>
          <div>
            <p className="font-cond text-4xl font-semibold text-s3i leading-none">{pct(f.verifyShare)}</p>
            <p className="text-sm text-ink-2 mt-2 flex gap-1.5"><EuroIcon aria-hidden size={16} className="mt-0.5 shrink-0 text-s3i" />Share of the 2026–34 cost per tonne that verified data removes</p>
          </div>
        </Panel>

        <Exhibit n={2} title={`${reds.name} flags red on ${reds.n} of ${SCORECARD_RULES.length} risks; staying on default values costs every one of the five mills more than ${eur(Math.floor(Math.min(...sc.map((r) => r.cells.penalty.v)) / 10) * 10)} a tonne`}
          subtitle="The five largest steel exporters on cost, margin, data, route and the 2030 step, per tonne"
          source={<>Model outputs at {PRICE_BASIS}, law in force. Plant intensities are grade D; margins are FY26 company averages per tonne sold (AM/NS India per tonne of crude steel). Thresholds: {SCORECARD_RULES.map((r) => `${r.label}: ${r.rule}`).join("; ")}.</>}
          table={{ columns: ["Producer", ...SCORECARD_RULES.map((r) => r.label)], rows: sc.map((r) => [r.p.name, ...SCORECARD_RULES.map((k) => `${r.cells[k.k].level} (${(+r.cells[k.k].v.toFixed(2))})`)]) }}>
          <Scorecard rows={sc} />
        </Exhibit>

        <Exhibit n={3} title={`Seven tests keep the bill between ${bn0(f.india.low)} and ${bn0(f.india.high)}; which year's trade we start from hardly matters`}
          subtitle="The 2026–34 bill when one assumption changes at a time"
          source="Quota limits from Reg. (EU) 2026/1384 Art. 8. Price cases: ABN AMRO (August 2026) and Materia (July 2026). Trade years from Eurostat Comext."
          table={{ columns: ["Test", "€ bn"], rows: [["Base case", +(f.india.base / 1e9).toFixed(1)], ...f.india.tests.map((t) => [t.label, +(t.value / 1e9).toFixed(1)])] }}>
          <RangeTests base={f.india.base} tests={f.india.tests} />
        </Exhibit>

        <Exhibit n={4} title={`On one tonne, verified data cuts the average cost from ${eur(f.vas.onDefaults)} to ${eur(f.vas.verified)}; efficiency, scrap and biochar take it to ${eur(f.vas.residual)}`}
          subtitle="CBAM on one tonne of hot-rolled coil, 2026–34 average, € per tonne, five largest mills, moves applied in order"
          source={`Model outputs; efficiency −0.2 t CO₂ from 2027, scrap and biochar −0.25 t from 2028, before the cost of those projects. We give this per tonne only, because ${pct(f.india.unmeasured)} of the headline comes from products with no published measured emissions.`}
          table={{ columns: ["Step", "€ per tonne"], rows: f.vas.steps.map((s) => [s.label, Math.round(s.value)]) }}>
          <MiniWaterfall steps={f.vas.steps} />
        </Exhibit>
      </div>

      <section className="mt-14" aria-labelledby="recs">
        <p className="text-xs font-semibold uppercase tracking-wide text-s1i">Verify first, cut second, hedge third</p>
        <h2 id="recs" className="font-cond text-[1.7rem] font-semibold leading-tight max-w-[40ch] mt-1">What we recommend, in order</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-2">
          {recs.map((r, i) => <RecCard key={r.title} r={r} i={i} hero={i === 0} />)}
        </ol>
        <p className="mt-4 text-sm text-ink-2 max-w-[80ch]">The main risk to this plan is the EU restricting verified data for Indian steel. <Link href="/roadmap#risks" className="text-s1i underline underline-offset-2">See the six risks we track.</Link></p>
      </section>

      <Panel className="mt-10 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-[60ch]">
          <h2 className="font-semibold text-lg">How we got here</h2>
          <p className="text-ink-2 mt-1">One question, four branches, and eight beliefs tested against a unit-tested model of the regulation.</p>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          <Link href="/approach" className="btn btn-primary"><Compass aria-hidden size={15} />See the approach</Link>
          <Link href="/model" className="btn btn-secondary"><SlidersHorizontal aria-hidden size={15} />Open the model</Link>
          <a href="/CBAM-India-one-pager.pdf" className="btn btn-secondary"><FileText aria-hidden size={15} />One-page PDF</a>
        </div>
      </Panel>
      <section className="mt-14" aria-labelledby="faq">
        <p className="text-xs font-semibold uppercase tracking-wide text-s1i">Quick answers</p>
        <h2 id="faq" className="font-cond text-[1.7rem] font-semibold leading-tight mt-1">Questions people ask about CBAM and India</h2>
        <div className="mt-5 grid gap-2 md:grid-cols-2">
          {qa.map((x) => (
            <details key={x.q} className="group rounded-xl border border-line bg-surface px-4 open:pb-4">
              <summary className="cursor-pointer list-none py-3 font-medium flex items-start justify-between gap-3">{x.q}<ChevronDown aria-hidden size={16} className="mt-1 shrink-0 text-ink-3 transition-transform group-open:rotate-180" /></summary>
              <p className="text-ink-2 text-[15px]">{x.a}</p>
            </details>
          ))}
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      </section>
    </div>
  );
}
