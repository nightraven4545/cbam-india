import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, Panel } from "@/components/consulting/core";
import { Wordmark } from "@/components/visual/Logo";
import { Exhibit, MoreEvidence } from "@/components/consulting/Exhibit";
import { Footprint, RouteMix, Spark } from "@/components/pages/IndustryCharts";
import { BarRows, ProductRank } from "@/components/pages/IndiaCharts";
import { PEER_DEFAULTS, PRODUCERS, benchmarkFor } from "@/lib/data";
import { LINES, lineCost, lineKt, quotaFill, quotaRows } from "@/lib/india";
import { DEFAULT_SCENARIO as S, producerCost, producerSummary, trajectory } from "@/lib/model";
import { PRICE_2026, PRICE_BASIS, YEARS, cbamCostPerTonne, cbamFactor, priceIn } from "@/lib/cbam";
import { AllocationBars, FootballField, Heatmap, Mekko, RiskMatrix, allocSplit } from "@/components/consulting/exhibits";
import { EU_FLAT_IMPORTS_2025, FIELD_SCENARIOS, footballField, mekko } from "@/lib/exhibits";

export const metadata: Metadata = { title: "Industry & players", description: "Who is exposed to EU CBAM among Indian steel, aluminium and cement producers, and why." };

const eur = (n: number) => `€${Math.round(n).toLocaleString("en-IN")}`;
const pct = (n: number) => `${Math.round(n * 100)}%`;

// One question a mill would ask, its answer in a line or two, then the exhibits that support it.
function Question({ id, q, a, children }: { id: string; q: string; a: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="grid gap-5">
      <div>
        <h2 id={id} className="font-cond text-[1.7rem] font-semibold leading-tight scroll-mt-20 sm:text-[2rem]">{q}</h2>
        <p className="mt-2 max-w-[68ch] text-lg text-ink-2">{a}</p>
      </div>
      {children}
    </section>
  );
}

export default function Industry() {
  const full = { ...S, passThrough: 1 };
  const f = quotaFill();
  const steel = PRODUCERS.filter((p) => p.sector === "steel");
  const rows = steel.map((p) => ({ p, r: producerSummary(p, full), t: trajectory(p, full), c2030: producerCost(p, full, "actual", { year: 2030 }).net }));

  const points = rows.map(({ p, t, c2030 }) => ({ id: p.id, name: p.name, x: c2030, x2026: t[0].actual, x2030: c2030, y: p.ebitdaEUR.value, z: p.euVolume.value }));
  const slope = S.passThrough / 0.75; // EBITDA per € of CBAM at which 25% of the margin is left (scorecard red line)
  const danger = points.filter((q) => q.y < q.x * slope).map((q) => q.name);
  const safe = points.filter((q) => !danger.includes(q.name)).map((q) => q.name);
  const quota = quotaRows(), over = quota.filter((r) => r.kt[2] > r.quota[0] + r.quota[1]).length;
  const cheap = quota[0], dear = quota[quota.length - 1];
  const year = 2027, p27 = priceIn(year, S.basePrice, S.growth);
  const products = LINES.map((l) => ({ l, cost: lineCost(l, year, p27), bill: lineCost(l, year, p27) * lineKt(l, year) * 1e3, share: (lineCost(l, year, p27) * l.kt[2]) / (l.eurM * 1e3) })).sort((a, b) => b.bill - a.bill).slice(0, 14);
  const stainless = products.find((x) => x.l.id === "ssbar")!, coil = products.find((x) => x.l.id === "hr")!;
  const ladder = PEER_DEFAULTS.steel.map((d) => ({ ...d, cost: cbamCostPerTonne({ year: 2026, mode: "default", defaultValue: d.value, actual: 0, benchmark: 1.37, price: PRICE_2026 }).net }));
  const inLadder = ladder.find((d) => d.country === "India")!, tr = ladder.find((d) => d.country === "Türkiye")!, kr = ladder.find((d) => d.country === "South Korea")!;
  const list = (a: string[]) => (a.length <= 1 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`);

  const mix = steel.map((p) => ({ name: p.name, "BF-BOF": p.routeShares[0], "DRI-EAF": p.routeShares[1] }));
  const gap = steel.map((p) => {
    const b = benchmarkFor(p), e = p.actualDirect.value;
    const f26 = cbamFactor(2026) * b, f30 = cbamFactor(2030) * b;
    return { id: p.id, name: p.name, e, free2026: f26, free2030: f30, covered2026: +Math.min(e, f26).toFixed(2), gap2026: +Math.max(0, e - f26).toFixed(2), covered2030: +Math.min(e, f30).toFixed(2), gap2030: +Math.max(0, e - f30).toFixed(2) };
  });
  const splits = gap.map((g) => allocSplit(g));
  const avg = (k: "share2026" | "share2030") => splits.reduce((a, s) => a + s[k], 0) / splits.length;
  const allOverHalf = splits.every((s) => s.share2030 > 0.5);
  const foot = PRODUCERS.filter((p) => p.sector !== "steel").map((p) => ({
    name: p.name, charged: p.sector === "cement" ? p.actualDirect.value + p.indirect.value : p.actualDirect.value, uncharged: p.sector === "cement" ? 0 : p.indirect.value,
  }));
  const mk = mekko(2030), mkIn = mk.find((c) => c.flag === "IN")!, mkKr = mk.find((c) => c.flag === "KR")!, mkTr = mk.find((c) => c.flag === "TR")!;
  const heat = rows.map(({ p, t }) => ({ id: p.id, name: p.name, values: t.map((x) => x.actual) }));
  const ff = footballField(2030);
  const ffTop = [...ff].sort((a, b) => b.hi - a.hi)[0];
  const al = foot.filter((x) => x.uncharged > 1);
  const alShare = al.reduce((a, x) => a + x.charged / (x.charged + x.uncharged), 0) / al.length;

  const alProducers = PRODUCERS.filter((p) => p.sector === "aluminium");
  const alIndirect = producerCost(alProducers[0], { ...full, includeIndirect: true }, "actual", { year: 2026 }).net;
  const alM = alProducers.map((p) => p.ebitdaEUR.value).sort((a, b) => a - b);

  return (
    <div>
      <PageHeader step="diagnosis" photo="melt" title="Your product sets the bill. Your mill sets the cost per tonne."
        lede={`India sent ${(f.before / 1000).toFixed(1)} million tonnes of CBAM steel to the EU in 2025. The EU quota now leaves room for about ${(f.after / 1000).toFixed(1)} million. Four questions decide what to do about it.`} />

      <div className="grid gap-14">
        <Question id="product" q="Which product should ship first?" a={`Stainless. CBAM takes ${pct(cheap.share)} of the price of ${cheap.name.toLowerCase()} and ${pct(dear.share)} of ${dear.name.toLowerCase()}.`}>
          <Exhibit level={3} n={1} title="How much of the price CBAM takes, by product" so={`India shipped more than its quota now allows in ${over} of ${quota.length} product groups. Use each quarterly opening for the products at the top of this list.`}
          subtitle="CBAM on default values in 2027 as a share of the 2025 import price, and whether 2025 shipments fit the EU quota"
          source={<>Implementing Reg. (EU) 2026/2819, Annex I (1,943,527 t a year, 51% of it listed as the trade-partner part); Eurostat Comext DS-045409, 2025, by 8-digit code. The 16 quotas are shown as 15 groups because customs data cannot separate two coated-sheet quotas. Both parts run as one quota and both are open to India today. Rod, sections, hollow sections and ordinary seamless tube have no Indian quota of their own and use a shared one. {`A separate 9.5% anti-dumping duty applies to cold-rolled steel (Reg. (EU) 2026/2547).`}</>}
          table={{ columns: ["Product", "2025 kt", "Quota kt", "of which trade-partner part", "Price €/t", "CBAM 2027 €/t", "Share of price"], rows: quota.map((r) => [r.name, r.kt[2], +(r.quota[0] + r.quota[1]).toFixed(1), r.quota[1], Math.round(r.priceT), Math.round(r.cbam), pct(r.share)]) }}>
          <ProductRank rows={quota} />
        </Exhibit>
          <MoreEvidence label="More evidence: which products carry the largest bill">
          <Exhibit level={3} n={2} title="Hot-rolled sheet carries the largest bill" so={`Stainless bar pays more per tonne (${eur(stainless.cost)} against ${eur(coil.cost)}) but loses a smaller share of its price.`}
          subtitle="The 14 products with the largest bill in 2027, on default values and inside the quota: € million, with the cost per tonne and its share of the price"
          source="Defaults from Implementing Reg. (EU) 2026/1740 and benchmarks from 2025/2620, weighted by the 8-digit codes India ships. Stainless and alloy steel have defaults of about 6.5 and 7.3 t, against 4.28 t for coil."
          table={{ columns: ["Product", "HS", "Bill 2027 € m", "€ per tonne", "Share of price"], rows: products.map((x) => [x.l.name, x.l.hs, Math.round(x.bill / 1e6), Math.round(x.cost), pct(x.share)]) }}>
          <BarRows rows={products.map((x) => ({ key: x.l.id, product: x.l.id, label: x.l.name, value: x.bill, text: `€${Math.round(x.bill / 1e6)}m`, sub: `${eur(x.cost)}/t, ${pct(x.share)} of price`, strong: x.l.group === "Stainless" }))} />
          <p className="text-xs text-ink-2 mt-3 inline-flex items-center gap-1.5"><span aria-hidden className="inline-block h-2.5 w-4 rounded-sm bg-s2" />Stainless steel</p>
        </Exhibit>
          </MoreEvidence>
        </Question>

        <Question id="rivals" q="How do we compare with Türkiye and South Korea?" a={`Worse, with or without verified data. On default values a tonne of Indian coil owes ${eur(inLadder.cost)}, against ${eur(tr.cost)} for Türkiye and ${eur(kr.cost)} for South Korea.`}>
          <Exhibit level={3} n={3} title="Only Indonesia has a higher default value than India" so="India's default value is the second highest of these twelve. Verified data replaces it with your own number."
          subtitle="Official EU default value for hot-rolled steel (CN 7208) by origin, tCO₂ per tonne before the mark-up, and the 2026 charge it produces"
          source={`Implementing Reg. (EU) 2026/1740, Annex I; all twelve are assigned the blast-furnace benchmark (1.370 t). Charge at ${eur(PRICE_2026)}/t with the 10% mark-up. This is not a ranking of mills: one with verified data pays on its own emissions.`}
          table={{ columns: ["Origin", "Default t", "2026 charge €/t"], rows: ladder.map((d) => [d.country, d.value, Math.round(d.cost)]) }}>
          <BarRows mark={1.37} markLabel="Benchmark, 1.370 t: 97.5% of it is free in 2026"
            rows={ladder.map((d) => ({ key: d.country, label: d.country, flag: d.flag, value: d.value, text: `${d.value.toFixed(2)} t`, sub: `${eur(d.cost)}/t`, strong: d.country === "India" }))} />
        </Exhibit>
          <MoreEvidence label="More evidence: the same comparison with verified data in 2030">
          <Exhibit level={3} n={4} title={`Even verified, India costs ${eur(mkIn.verified!)} a tonne in 2030, twice Türkiye`} so={`South Korea pays ${eur(mkKr.verified!)} and Türkiye ${eur(mkTr.verified!)}. Staying on default values would add ${eur(mkIn.penalty!)} to India's cost.`}
          subtitle="EU flat-steel imports by origin, 2025: column width = share of the ~23 Mt market; height = 2030 CBAM cost per tonne at 100% pass-through"
          source={<>{EU_FLAT_IMPORTS_2025.source} (grade C). Defaults from Reg. (EU) 2026/1740. Verified intensities are estimates (grade D): India 2.24 t, Korea 2.0 t, Türkiye 1.0 t. Price: {PRICE_BASIS}.</>}
          table={{ columns: ["Origin", "Mt", "Share", "Verified €/t", "Extra on defaults €/t"], rows: mk.map((c) => [c.name, +c.mt.toFixed(2), `${Math.round(c.share * 100)}%`, c.verified === null ? "n/a" : Math.round(c.verified), c.penalty === null ? "n/a" : Math.round(c.penalty)]) }}>
          <Mekko cols={mk} year={2030} />
        </Exhibit>
          </MoreEvidence>
        </Question>

        <Question id="mills" q="Which mill can absorb the cost?" a={`${safe.length ? `${list(safe)}, best of the five. ` : ""}${list(danger)} would each keep less than a quarter of their margin in 2030, even with verified data.`}>
        <section aria-labelledby="players">
          <h3 id="players" className="font-cond text-xl font-semibold mb-3">The five mills, with verified data</h3>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {rows.map(({ p, r, t }) => (
              <li key={p.id} className="rounded-[10px] border border-line bg-surface p-4">
                <Wordmark id={p.id} name={p.name} />
                <div className="mt-3"><Spark data={t} /></div>
                <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-sm mt-2">
                  <dt className="text-ink-3">2026</dt><dd className="text-right">{eur(r.act.net)}/t</dd>
                  <dt className="text-ink-3">2034</dt><dd className="text-right">{eur(t[8].actual)}/t</dd>
                                    <dt className="text-ink-3">On defaults</dt><dd className="text-right text-s2i">{eur(r.def.net)}/t</dd>
                </dl>
                <details className="fold group mt-3 text-xs text-ink-2"><summary className="font-medium text-s1i hover:underline">About this mill</summary><p className="mt-1.5">{p.route}. {p.note}</p></details>
              </li>
            ))}
          </ul>
        </section>

          <Exhibit level={3} n={5} title="Mills below the line keep less than a quarter of their margin"
          subtitle="2030 CBAM cost per tonne with verified data against EBITDA per tonne sold; arrows show the move from 2026"
          source={`Price: ${PRICE_BASIS}. The line assumes exporters bear half the cost, as on the scorecard. EBITDA from FY26 company reports at ₹102.47 per euro (AM/NS India per tonne of crude steel, derived). EU volumes are estimates and only set the bubble size.`}
          table={{ columns: ["Producer", "2030 €/t", "EBITDA €/t", "EU Mt"], rows: points.map((p) => [p.name, Math.round(p.x), p.y, p.z]) }}>
          <RiskMatrix points={points} slope={slope} />
        </Exhibit>
          <MoreEvidence label="More evidence: production route, free allocation, yearly cost and price scenarios">
            <div className="grid gap-6 lg:grid-cols-2">
          <Exhibit level={3} n={6} title="DRI capacity earns a smaller free allocation"
            subtitle="Share of output by route (estimated)" source="Company reports; analyst estimates (grade D)."
            table={{ columns: ["Producer", "BF-BOF", "DRI-EAF"], rows: mix.map((x) => [x.name, x["BF-BOF"], x["DRI-EAF"]]) }}>
            <RouteMix data={mix} />
          </Exhibit>
          <Panel className="p-5 sm:p-6">
            <h4 className="font-cond text-xl font-semibold leading-snug">Why route matters</h4>
            <p className="text-ink-2 mt-2">This applies to verified data only; on default values every Indian mill gets the blast-furnace benchmark. Free allocation is the CBAM factor times the benchmark of the production route. For hot-rolled flat steel the BF-BOF benchmark is 1.370 t, but DRI-EAF is 0.481 t and scrap-EAF is 0.072 t.</p>
            <p className="text-ink-2 mt-2">A coal-based DRI plant emitting as much as a blast furnace therefore pays on almost all of its emissions from day one. The EU rewards gas-DRI and scrap-EAF for being clean, not coal-DRI for being DRI.</p>
            <p className="text-ink-2 mt-2">As free allocation goes, the route matters less and the emissions matter more. AM/NS India starts in the middle of the five in 2026 and ends as the cheapest in 2034.</p>
          </Panel>
            </div>
          <Exhibit level={3} n={7} title={allOverHalf ? "By 2030 every mill pays on over half of its emissions" : "By 2030 most mills pay on more of their emissions"} so={`The charged share rises from ${Math.round(avg("share2026") * 100)}% to ${Math.round(avg("share2030") * 100)}% on average in four years.`}
          subtitle="Verified direct tCO₂ per tonne split into the part covered by free allocation and the part charged"
          source="Implementing Reg. 2025/2620 benchmarks; CBAM factor 97.5% (2026), 51.5% (2030); intensities grade D."
          table={{ columns: ["Producer", "Covered 2026", "Charged 2026", "Covered 2030", "Charged 2030"], rows: gap.map((g) => [g.name, g.covered2026, g.gap2026, g.covered2030, g.gap2030]) }}>
          <AllocationBars rows={gap} />
        </Exhibit>
          <Exhibit level={3} n={8} title="The cost steps up in 2030 for every mill" so="Plant projects need to be running before 2030, when free allocation drops the most."
          subtitle="Verified CBAM cost per tonne by producer and year, € (100% pass-through); darker = higher, 2030 outlined"
          source={`Price: ${PRICE_BASIS}. Intensities grade D.`}
          table={{ columns: ["Producer", ...YEARS.map(String)], rows: heat.map((h) => [h.name, ...h.values.map((v) => Math.round(v))]) }}>
          <Heatmap rows={heat} years={YEARS} highlight={2030} />
        </Exhibit>
          <Exhibit level={3} n={9} title={ff.every((r) => r.hi < r.onDefaults) ? "Verified data beats default values in every price case" : "In a high-price case some mills lose the benefit of verified data"} so={`${ffTop.p.name} has the widest range, ${eur(ffTop.lo)} to ${eur(ffTop.hi)} a tonne.`}
          subtitle="2030 CBAM cost per tonne with verified data across four price and policy scenarios, against the base case on EU default values"
          source={<>Scenarios: {FIELD_SCENARIOS.map((f) => f.label).join("; ")}. 100% pass-through.</>}
          table={{ columns: ["Producer", "Low €/t", "Base €/t", "High €/t", "On defaults €/t"], rows: ff.map((r) => [r.p.name, Math.round(r.lo), Math.round(r.base), Math.round(r.hi), Math.round(r.onDefaults)]) }}>
          <FootballField rows={ff.map((r) => ({ id: r.p.id, name: r.p.name, lo: r.lo, hi: r.hi, base: r.base, onDefaults: r.onDefaults }))} />
        </Exhibit>
          </MoreEvidence>
        </Question>

        <Question id="other" q="What about aluminium and cement?" a={`Aluminium pays on only about ${Math.round(alShare * 100)}% of its footprint today, because its electricity is not charged. Cement pays on everything, but India barely ships it to the EU.`}>
          <Exhibit level={3} n={10} title="CBAM charges little of aluminium's footprint, and all of cement's"
          subtitle="tCO₂ per tonne of product: charged by CBAM today vs electricity emissions outside the charge"
          source="Steel and aluminium are Annex II goods (direct emissions only); cement includes indirect. Intensities grade D (IAI ranges, BRSR on an OPC basis)."
          table={{ columns: ["Producer", "Charged", "Not charged"], rows: foot.map((x) => [x.name, x.charged, x.uncharged]) }}>
          <Footprint data={foot} />
          <p className="text-sm text-ink-2 mt-3">If the EU adds indirect emissions for aluminium, Indian smelters on captive coal would face about {eur(alIndirect)}/t, against FY26 margins of {eur(alM[0])} to {eur(alM[1])}/t. Test it in the <Link href="/model?sector=aluminium&p=vedanta&indirect=1" className="text-s1i underline underline-offset-2">model</Link>.</p>
        </Exhibit>
        </Question>
      </div>
    </div>
  );
}
