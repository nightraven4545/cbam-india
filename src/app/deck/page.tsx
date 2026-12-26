import type { Metadata } from "next";
import CliffChart from "@/components/pages/CliffChart";
import MiniWaterfall from "@/components/pages/MiniWaterfall";
import { Footprint, GapChart } from "@/components/pages/IndustryCharts";
import { QuotaChart } from "@/components/pages/IndiaCharts";
import { Prioritisation } from "@/components/pages/RoadmapCharts";
import { RiskMatrix } from "@/components/consulting/exhibits";
import FormulaFlow from "@/components/consulting/FormulaFlow";
import { PRODUCERS, benchmarkFor } from "@/lib/data";
import { DEFAULT_SCENARIO as S } from "@/lib/model";
import { PRICE_BASIS, cbamFactor } from "@/lib/cbam";
import { billByYear, quotaRows } from "@/lib/india";
import { facts, initiatives } from "@/lib/storyline";
import Presenter from "@/components/Presenter";

export const metadata: Metadata = { title: "Executive deck", description: "Ten-slide executive summary of the CBAM India engagement, generated from the live model." };

const SECTIONS = ["Situation", "Diagnosis", "Solutions", "Roadmap"] as const;

function Slide({ n, section, title, source, children }: { n: number; section: (typeof SECTIONS)[number]; title: string; source?: string; children: React.ReactNode }) {
  return (
    <section className="slide mx-auto mb-8 w-full max-w-[1100px] rounded-[10px] border border-line bg-surface p-6 sm:p-9 flex flex-col">
      <div className="flex items-center justify-between gap-4 text-xs text-ink-3">
        <ol className="flex gap-3" aria-label="Deck sections">{SECTIONS.map((s) => <li key={s} className={s === section ? "text-ink font-medium border-b-2 border-ink pb-0.5" : ""}>{s}</li>)}</ol>
        <span>{n} / 10</span>
      </div>
      <h2 className="font-cond text-[1.55rem] sm:text-[1.8rem] leading-tight font-semibold mt-4 max-w-[46ch]">{title}</h2>
      <div className="mt-5 flex-1">{children}</div>
      {source && <p className="text-[11px] text-ink-3 mt-4">Source: {source}</p>}
    </section>
  );
}

export default function Deck() {
  const f = facts();
  const { eur, m, bn, bn0, pct } = f.fmt;
  const steel = PRODUCERS.filter((p) => p.sector === "steel");
  const points = f.sums.map(({ p, t }) => ({ id: p.id, name: p.name, x2026: t[0].actual, x2030: t[4].actual, y: p.ebitdaEUR.value, z: p.euVolume.value }));
  const slope = S.passThrough / 0.75;
  const safe = points.filter((q) => q.y >= q.x2030 * slope).map((q) => q.name);
  const gap = steel.map((p) => { const b = benchmarkFor(p), e = p.actualDirect.value, f26 = cbamFactor(2026) * b, f30 = cbamFactor(2030) * b; return { name: p.name, covered2026: +Math.min(e, f26).toFixed(2), gap2026: +Math.max(0, e - f26).toFixed(2), covered2030: +Math.min(e, f30).toFixed(2), gap2030: +Math.max(0, e - f30).toFixed(2) }; });
  const foot = PRODUCERS.filter((p) => p.sector !== "steel").map((p) => ({ name: p.name, charged: p.sector === "cement" ? p.actualDirect.value + p.indirect.value : p.actualDirect.value, uncharged: p.sector === "cement" ? 0 : p.indirect.value }));
  const TONE = { Company: "s1", Government: "s2", "MSME clusters": "s3" } as const;
  const pts = initiatives().map((x, i) => ({ name: `${i + 1}. ${x.name}`, label: String(i + 1), x: x.ease, y: x.impact, z: 1, tone: TONE[x.owner] }));
  const quota = quotaRows(), over = quota.filter((r) => r.kt[2] > r.quota[0] + r.quota[1]).length;
  const bill = billByYear();

  return (
    <div>
      <h1 className="font-cond text-3xl font-semibold print:hidden">Executive deck</h1>
      <p className="text-sm text-ink-3 mt-1 mb-6 print:hidden">Ten slides generated from the live model. Print or save as PDF (Ctrl/Cmd + P, landscape) for one slide per page.</p>

      <Presenter>
      <Slide n={1} section="Situation" title={`CBAM could cost about ${bn0(f.india.base)} on Indian steel by 2034 if every tonne stays on default values; verified data removes ${pct(f.verifyShare)} of the cost per tonne`}>
        <div className="grid gap-6 sm:grid-cols-3">
          {[[eur(f.defaultPerT) + "/t", "2026 CBAM on Indian hot-rolled coil on default values", "text-s2i"], [eur(f.verifiedPerT) + "/t", "The same tonne with verified data, average of the five largest mills", "text-s1i"], [`${bn0(f.india.low)}–${bn0(f.india.high).slice(1)}`, "Range of the 2026–34 total across seven tests", "text-s3i"]].map(([v, k, c]) => (
            <div key={k} className="border-t-2 border-ink pt-3"><p className={`font-cond text-4xl font-semibold ${c}`}>{v}</p><p className="text-sm text-ink-2 mt-2">{k}</p></div>
          ))}
        </div>
        <div className="grid gap-px mt-8 rounded-lg border border-line bg-line overflow-hidden sm:grid-cols-3 text-sm">
          {[["Situation", "EU importers have owed CBAM since 1 January 2026. They start buying certificates on 1 February 2027."], ["Complication", "Unverified steel is charged on India's default value plus up to 30%, and the EU quota caps volume at 1.94 Mt."], ["Question", "How should producers and the state respond, and in what order?"]].map(([k, v]) => <div key={k} className="bg-surface p-3"><p className="font-semibold">{k}</p><p className="text-ink-2">{v}</p></div>)}
        </div>
      </Slide>

      <Slide n={2} section="Situation" title="The 2.5% cut in 2026 applies to the benchmark, not to emissions, so everything above the benchmark is charged in full from day one" source="Regulation (EU) 2023/956; Implementing Regs. (EU) 2025/2620 and 2026/1740.">
        <FormulaFlow />
        <p className="text-sm text-ink-2 mt-6">CBAM factor F<sub>t</sub>: 97.5% (2026) → 95% → 90% → 77.5% → <strong className="text-ink">51.5% (2030)</strong> → 39% → 26.5% → 14% → 0% (2034). Steel and aluminium count direct emissions only; cement also counts electricity.</p>
      </Slide>

      <Slide n={3} section="Diagnosis" title={`The bill climbs from ${bn(bill[0].total)} in 2026 to ${bn(bill[8].total)} in 2034 on default values`} source={`Eurostat 2025 trade held flat, inside the EU quota. ${PRICE_BASIS}.`}>
        <CliffChart bill={bill} flat={f.flat} />
      </Slide>

      <Slide n={4} section="Diagnosis" title={`In ${over} of ${quota.length} product groups India shipped more in 2025 than its EU quota now allows`} source="Implementing Reg. (EU) 2026/2819; Eurostat Comext 2025. Percentages: CBAM on default values in 2027 as a share of the product's price.">
        <QuotaChart rows={quota} />
      </Slide>

      <Slide n={5} section="Diagnosis" title={safe.length === 1 ? `Only ${safe[0]} keeps more than a quarter of its margin in 2030, even with verified data` : `Only ${safe.join(" and ")} keep more than a quarter of their margin in 2030, even with verified data`} source={`${PRICE_BASIS}; half of the cost borne by exporters; FY26 company margins; intensities grade D.`}>
        <RiskMatrix points={points} slope={slope} />
      </Slide>

      <Slide n={6} section="Diagnosis" title="By 2030 every producer pays on more than half of its emissions, and aluminium's electricity is the tail risk" source="Implementing Reg. (EU) 2025/2620 benchmarks; intensities grade D.">
        <GapChart data={gap} />
        <div className="mt-4"><Footprint data={foot} /></div>
      </Slide>

      <Slide n={7} section="Solutions" title={`On one tonne, verified data and plant work cut the average cost from ${eur(f.vas.onDefaults)} to ${eur(f.vas.residual)}`} source="Model, 2026–34 average, five largest mills; moves applied in order, before project costs.">
        <MiniWaterfall steps={f.vas.steps} height={380} />
      </Slide>

      <Slide n={8} section="Solutions" title={`Hydrogen steel is an option, not a project: in ${f.h2last.year} it breaks even at ${eur(f.h2last.price)} a tonne of CO₂, against ${eur(f.path2034)} on our path`} source="Real-option model with 30% price volatility; IEA cost ranges (grade D).">
        <div className="grid gap-6 sm:grid-cols-3">
          {[[eur(f.h2.npvNow) + "/t", "Value if built in 2026 on a dedicated EU line"], [eur(f.h2.optionValue) + "/t", "Value of keeping the right to build any year to 2034"], [eur(f.h2last.price), `Certificate price needed to break even in ${f.h2last.year}`]].map(([v, k]) => (
            <div key={k} className="border-t-2 border-ink pt-3"><p className="font-cond text-4xl font-semibold">{v}</p><p className="text-sm text-ink-2 mt-2">{k}</p></div>
          ))}
        </div>
        <p className="text-ink-2 mt-6 max-w-[70ch]">Keep sites, power and gas-DRI designs ready for hydrogen. Let the certificate price and a buyer premium decide when to switch.</p>
      </Slide>

      <Slide n={9} section="Roadmap" title="Start now with verification, contract terms, verifier capacity and supplier data for MSMEs" source="Value and ease are analyst scores from 1 to 5 (grade D).">
        <Prioritisation points={pts} />
      </Slide>

      <Slide n={10} section="Roadmap" title="Verify first, cut second, hedge third">
        <ol className="list-decimal pl-5 space-y-2 text-ink-2">
          <li><strong className="text-ink">Verify:</strong> book an accredited verifier now; the first declarations are due on 30 September 2027.</li>
          <li><strong className="text-ink">Cut:</strong> run efficiency, scrap and biochar at the plants that supply Europe before free allocation drops in 2030.</li>
          <li><strong className="text-ink">Hedge:</strong> index the CBAM share in EU contracts and name the import year.</li>
          <li><strong className="text-ink">Use the quota:</strong> fill the products where CBAM takes the least of the price.</li>
          <li><strong className="text-ink">Government:</strong> finish CCTS steel targets, drop the export-levy idea, and use the trade agreement to improve India&apos;s default value. CCTS credit is worth at most {m(f.ccts[1])} over 2027–34.</li>
          <li><strong className="text-ink">MSMEs:</strong> €{f.dsIn.toFixed(1)}bn of goods are already in scope; start with Ludhiana, Rajkot and Moradabad.</li>
        </ol>
      </Slide>
      </Presenter>
    </div>
  );
}
