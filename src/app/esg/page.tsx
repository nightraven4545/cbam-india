import type { Metadata } from "next";
import { PageHeader } from "@/components/consulting/core";
import { Exhibit } from "@/components/consulting/Exhibit";
import { EtsHistory, CbamTimeline } from "@/components/pages/MarketsCharts";
import { Takeaway, Toc } from "@/components/consulting/ApproachParts";
import { CarbonStack, CostFlow, EsgScorecard, FrameworksMatrix, GreenwashGrid, PriceLadder } from "@/components/esg/EsgParts";
import PathwayChart from "@/components/esg/PathwayChart";
import { ESG, FRAMEWORKS, GW_TESTS, PRICE_LADDER, REQUIREMENTS, TAXONOMY, borderGap, greenwashTests, historicRate, pathway, requiredRate, reuse } from "@/lib/esg";
import { FX, PRODUCERS } from "@/lib/data";
import { DEFAULT_SCENARIO, producerCost } from "@/lib/model";
import { PRICE_2026, PRICE_BASIS, priceIn } from "@/lib/cbam";

const eur = (n: number) => `€${Math.round(n).toLocaleString("en-IN")}`;
const pctAbs = (r: number) => `${Math.abs(r * 100).toFixed(1)}%`;
const COLORS = ["var(--c1)", "var(--c2)", "var(--c3)", "var(--c4)", "var(--c6)"];
const TOC = [
  { id: "prices", label: "Carbon prices" }, { id: "flow", label: "Cost flow" }, { id: "frameworks", label: "Frameworks" },
  { id: "scorecard", label: "ESG scorecard" }, { id: "pathway", label: "Net-zero paths" }, { id: "greenwashing", label: "Greenwashing" },
  { id: "india", label: "India's stack" }, { id: "history", label: "EU price & timeline" }, { id: "primer", label: "Primer" },
];
import { ETS_PRICES } from "@/lib/roadmap";

export const metadata: Metadata = { title: "ESG & carbon markets", description: "Carbon taxes, EU ETS, India's PAT/ESCerts and CCTS, voluntary markets, CORSIA, futures, net-zero maths and greenwashing." };

// Worked firm-level net-zero example (illustrative integrated steelmaker, not a real company).
const base = { output: 20, s1: 2.1, s2: 0.25, s3: 0.45 }; // Mt crude steel; tCO2e/t
const baseYear = 2025, target = 2050;
const abs = (base.s1 + base.s2 + base.s3) * base.output;
const linear = abs / (target - baseYear);

export default function Esg() {
  const ladder = PRICE_LADDER;
  const disclosed = ESG.filter((p) => p.intensity !== null);
  const rates = disclosed.map((p) => requiredRate(p)).filter((r): r is number => r !== null);
  const above = disclosed.filter((p) => p.intensity! >= TAXONOMY.green);
  const rising = ESG.filter((p) => (historicRate(p) ?? 0) > 0);
  const gw = ESG.map((p) => Object.values(greenwashTests(p)));
  const passAll = gw.filter((r) => r.every((x) => x === "green")).length, passNone = gw.filter((r) => r.every((x) => x !== "green")).length;
  const steeper = disclosed.filter((p) => historicRate(p) !== null && requiredRate(p)! < historicRate(p)!);
  const instFw = FRAMEWORKS.filter((f) => f.marks[4] === "yes" && f.marks[3] === "yes").map((f) => f.name);
  const listAnd = (a: string[]) => (a.length <= 1 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`);
  const tata = PRODUCERS.find((p) => p.id === "tata")!;
  const s30 = { ...DEFAULT_SCENARIO, year: 2030 };
  const act = producerCost(tata, s30, "actual");
  const credit = producerCost(tata, { ...s30, originCarbonPrice: 20 }, "actual");
  const price2030 = priceIn(2030, DEFAULT_SCENARIO.basePrice, DEFAULT_SCENARIO.growth);
  const flowHit = act.net * DEFAULT_SCENARIO.passThrough;
  const flowShare = flowHit / tata.ebitdaEUR.value;
  const flow = [
    { label: "EU carbon price (2030 path)", value: `${eur(price2030)}/t`, sub: `€${PRICE_2026} in 2026, futures path to 2029` },
    { label: "Certificates per tonne", value: `${act.certificates.toFixed(2)} t`, sub: `${act.applied.toFixed(2)} t verified − ${act.freeAllocation.toFixed(2)} t free allocation` },
    { label: "EU importer's CBAM bill", value: `${eur(act.net)}/t`, sub: "certificates × price, paid by the importer" },
    { label: "Passed back in the price", value: `${eur(flowHit)}/t`, sub: `${Math.round(DEFAULT_SCENARIO.passThrough * 100)}% pass-through in contract terms` },
    { label: "Share of EBITDA per EU tonne", value: `${Math.round(flowShare * 100)}%`, sub: `of ${eur(tata.ebitdaEUR.value)}/t FY26 EBITDA` },
  ];
  return (
    <div>
      <PageHeader title={`One of India's five big steelmakers sells certified green steel; the company averages of the other ${above.length} sit above India's ${TAXONOMY.green} t line`}
        lede="An ESG view of the same problem: what carbon costs where, how that cost reaches an Indian plant, which disclosures buyers and regulators require, how credible each producer's targets are, and where greenwashing risk sits." />
      <div className="xl:grid xl:grid-cols-[1fr_200px] xl:gap-10">
        <div className="grid gap-6 min-w-0">
          <section id="prices" className="grid gap-4 scroll-mt-20">
            <Takeaway>Carbon is far cheaper outside Europe. China and Korea price it at under €10 a tonne and hand out most allowances free, and the EU nets free allowances out, so their exporters can deduct less than that. An Indian steel exporter can deduct nothing yet, because no steel plant has a carbon price to pay.</Takeaway>
            <Exhibit n={1} title={`Europe prices carbon at about ${eur(ladder[0].eur!)}/t; China and Korea sit below €10, and no Indian credit has traded`}
              subtitle={`Carbon price per tCO₂, latest available, € (dollar prices at the 2026 average rate, $${FX.y2026.usd}/€); right column = gap to the CBAM price`}
              source={<>{ladder.map((p) => `${p.name}: ${p.source} (grade ${p.grade})`).join("; ")}.</>}
              table={{ columns: ["Scheme", "Native price", "€/t", "Gap to CBAM €/t"], rows: ladder.map((p) => [p.name, p.native, p.eur === null ? "n/a" : +p.eur.toFixed(2), +borderGap(p).toFixed(2)]) }}>
              <PriceLadder items={ladder} />
            </Exhibit>
          </section>

          <section id="flow" className="grid gap-4 scroll-mt-20">
            <Takeaway>{`At the base 50% pass-through, CBAM takes ${Math.round(flowShare * 100)}% of ${tata.name}'s EBITDA on each EU tonne in 2030, so contract terms matter as much as emissions.`}</Takeaway>
            <Exhibit n={2} title={`How a carbon price reaches an Indian plant: ${eur(price2030)}/t in Europe becomes ${eur(flowHit)}/t off the margin of a verified ${tata.name} tonne in 2030`}
              subtitle="One tonne of hot-rolled coil, verified data, 2030, base scenario. Article 9 shown as a side branch at an explicit €20/t Indian price"
              source={`Price: ${PRICE_BASIS}. CBAM factor 51.5% (2030); 50% pass-through is an assumption; EBITDA FY26 per tonne sold (grade C).`}>
              <CostFlow steps={flow} credit={{ value: `−${eur(credit.originCredit)}/t`, sub: `on the importer's bill if India charged €20/t on all steel output and the EU accepted it; today it is zero` }} />
            </Exhibit>
          </section>

          <section id="frameworks" className="grid gap-4 scroll-mt-20">
            <Takeaway>{`Build installation-level, product-level emissions data once: it feeds ${reuse(4)} of the ${FRAMEWORKS.length} frameworks here, including CBAM, the Green Steel Taxonomy and ResponsibleSteel. Corporate BRSR numbers do not.`}</Takeaway>
            <Exhibit n={3} title={`Every framework asks for Scope 1 and 2, but only ${listAnd(instFw)} need installation-level product footprints`}
              subtitle="What each disclosure or target framework requires of a steel producer"
              source="Analyst mapping of the GHG Protocol Corporate Standard, SEBI BRSR Core, IFRS S2, ESRS E1, Regulation (EU) 2023/956, India Green Steel Taxonomy (Dec 2024), SBTi steel guidance and the ResponsibleSteel Standard (grade C)."
              table={{ columns: ["Framework", ...REQUIREMENTS], rows: FRAMEWORKS.map((f) => [f.name, ...f.marks.map((m) => (m === "yes" ? "Required" : m === "part" ? "Partial" : "–"))]) }}>
              <FrameworksMatrix />
            </Exhibit>
          </section>

          <section id="scorecard" className="grid gap-4 scroll-mt-20">
            <Takeaway>{`Company averages run from ${Math.min(...disclosed.map((p) => p.intensity!)).toFixed(2)} to ${Math.max(...disclosed.map((p) => p.intensity!)).toFixed(2)} t, but on different boundaries, so compare each company with its own past. The stated targets need cuts of ${pctAbs(Math.max(...rates))} to ${pctAbs(Math.min(...rates))} a year.`}</Takeaway>
            <Exhibit n={4} title={`AM/NS India has 37% of a year's output certified green; ${rising.length ? `${rising.map((p) => p.name).join(" and ")} has a higher intensity than when its series began` : "all five are moving toward their targets"}`}
              subtitle="Producer climate disclosures: latest Scope 1+2 intensity, taxonomy rating, 2030 target and the annual cut it implies, recent trend, net-zero year, renewable share"
              source={<>{ESG.map((p) => `${p.name}: ${p.source}`).join("; ")}. The taxonomy is measured per tonne of finished steel, so a company average per tonne of crude steel does not show what would pass. SAIL counts mines and townships; the others do not. &quot;Not disclosed&quot; means not found in these sources.</>}
              table={{ columns: ["Producer", "Intensity", "Year", "2030 target", "Cut needed/yr", "Trend/yr", "Net zero", "Grade"], rows: ESG.map((p) => [p.name, p.intensity ?? "n/d", p.intensityYear ?? "n/d", p.target2030 ?? "n/d", requiredRate(p) === null ? "n/d" : pctAbs(requiredRate(p)!), historicRate(p) === null ? "n/d" : (historicRate(p)! * 100).toFixed(1) + "%", p.netZero ?? "n/d", p.grade]) }}>
              <EsgScorecard rows={ESG} />
            </Exhibit>
          </section>

          <section id="pathway" className="grid gap-4 scroll-mt-20">
            <Exhibit n={5} title={`For ${steeper.length} of ${disclosed.length} disclosing producers the 2030 path is steeper than their own track record; 2026–30 is where credibility will be tested`}
              subtitle="Scope 1+2 intensity, tCO₂ per tonne of crude steel: reported (solid) and the straight line to each 2030 target and net-zero year (dashed)"
              source="Company disclosures as in Exhibit 4; JSW's 2005 base is derived from its stated −42% target; Tata Steel's target year is FY31. SAIL has no comparable 2030 target. Straight lines are an analytical device, not company guidance.">
              <PathwayChart green={TAXONOMY.green} series={disclosed.map((p, i) => ({ id: p.id, name: p.name, color: COLORS[i], points: pathway(p) }))} />
            </Exhibit>
          </section>

          <section id="greenwashing" className="grid gap-4 scroll-mt-20">
            <Takeaway>Greenwashing risk for steel is less about slogans than about numbers: intensity-only targets, trends that contradict targets, and quoting corporate BRSR figures where buyers need CBAM-boundary values.</Takeaway>
            <Exhibit n={6} title={`${passAll === 0 ? "No producer passes every test" : `${passAll} producer(s) pass every test`}${passNone ? `, and ${passNone} pass none` : ""}: the common gaps are intensity-only targets and undisclosed renewable shares`}
              subtitle="Greenwashing-risk tests applied to each producer's disclosures, with three enforcement cases that set the standard"
              source={<>Tests follow the CCPA Guidelines for Prevention and Regulation of Greenwashing (India, 2024) and Directive (EU) 2024/825 on empowering consumers for the green transition: {GW_TESTS.map((t) => `${t.label} (${t.basis})`).join("; ")}.</>}
              table={{ columns: ["Producer", ...GW_TESTS.map((t) => t.label)], rows: ESG.map((p) => [p.name, ...GW_TESTS.map((t) => greenwashTests(p)[t.id])]) }}>
              <GreenwashGrid rows={ESG} />
            </Exhibit>
          </section>

          <section id="india" className="grid gap-4 scroll-mt-20">
            <Exhibit n={7} title="India's carbon stack is built bottom-up from energy efficiency; the EU now lists its carbon market, but steel has no price to credit yet"
              subtitle="India's carbon-pricing instruments, from the oldest layer to the CBAM link"
              source="BEE PAT scheme; Carbon Credit Trading Scheme 2023 and its amendments; target notifications for FY2025-26 and FY2026-27; draft steel notification G.S.R. 517(E); Implementing Reg. (EU) 2026/2498, Annex II.">
              <CarbonStack />
            </Exhibit>
          </section>

          <div id="history" className="grid gap-6 lg:grid-cols-2 scroll-mt-20">
            <Exhibit n={8} title={`The EU price has averaged €65 to €85 a year since 2022; CBAM certificates follow it`}
              subtitle="EU allowance (EUA) annual average price, €/tCO₂"
              source="ICE front-December annual averages (LSEG Carbon Research for 2025); 2026 = average of the four CBAM quarterly prices, the fourth provisional."
              table={{ columns: ["Year", "€/t"], rows: ETS_PRICES.map((x) => [x.year, x.price]) }}>
              <EtsHistory data={ETS_PRICES} />
            </Exhibit>
            <Exhibit n={9} title="The law in force runs to 2034; a wider scope is agreed and a slower phase-out is only proposed"
              subtitle="CBAM milestones by how final they are">
              <CbamTimeline />
            </Exhibit>
          </div>
        </div>
        <Toc items={TOC} />
      </div>
      <h2 id="primer" className="font-cond text-[1.7rem] font-semibold mt-14 mb-4 scroll-mt-20">Primer: instruments, India&apos;s stack, net zero and greenwashing</h2>
      <div className="grid gap-3">
        <details className="group rounded-[10px] border border-line bg-surface px-5 py-1 open:pb-4">
          <summary className="cursor-pointer list-none py-3 font-cond text-lg font-semibold flex items-center justify-between gap-4">Carbon tax vs emissions trading<span className="text-ink-3 text-sm font-sans font-normal group-open:hidden">Expand</span><span className="text-ink-3 text-sm font-sans font-normal hidden group-open:inline">Collapse</span></summary>
          <div className="prose-cbam">
      <table tabIndex={0}>
        <thead><tr><th /><th>Carbon tax</th><th>Emissions trading (cap-and-trade / baseline-and-credit)</th></tr></thead>
        <tbody>
          <tr><td>What is fixed</td><td>Price per tCO₂</td><td>Quantity (cap) or intensity (baseline); the price floats</td></tr>
          <tr><td>Certainty</td><td>Price certainty, emissions uncertain</td><td>Emissions certainty, price volatile</td></tr>
          <tr><td>Examples</td><td>Sweden, Canada (federal fuel charge, now removed for consumers), Singapore</td><td>EU ETS, UK ETS, China ETS (intensity), India CCTS (intensity)</td></tr>
          <tr><td>Border measure</td><td colSpan={2}>CBAM mirrors the EU ETS price at the border, so EU producers are not undercut by imports that pay no carbon cost</td></tr>
        </tbody>
      </table>

          </div>
        </details>
        <details className="group rounded-[10px] border border-line bg-surface px-5 py-1 open:pb-4">
          <summary className="cursor-pointer list-none py-3 font-cond text-lg font-semibold flex items-center justify-between gap-4">EU ETS, the price behind CBAM<span className="text-ink-3 text-sm font-sans font-normal group-open:hidden">Expand</span><span className="text-ink-3 text-sm font-sans font-normal hidden group-open:inline">Collapse</span></summary>
          <div className="prose-cbam">
      <ul>
        <li>Launched in 2005; covers power, industry, aviation and, since 2024, maritime. It is a cap-and-trade system with an annual linear reduction factor; the Fit-for-55 reform targets −62% against 2005 by 2030.</li>
        <li>The Market Stability Reserve (2019) withdraws surplus allowances, which has kept yearly average prices between about €65 and €85 since 2022.</li>
        <li>Heavy industry receives <strong>free allocation</strong> based on product benchmarks. CBAM replaces it gradually: the CBAM factor runs 97.5% (2026) → 51.5% (2030) → 0% (2034) under current law.</li>
        <li>The CBAM certificate price is the average of EU ETS auction prices: quarterly in 2026 (€75.36, €75.28, €82.32, and a provisional €85.49), weekly from 2027.</li>
        <li><strong>Carbon futures:</strong> EUA futures and options on ICE Endex (and EEX) are the liquid hedge. They cover most of the price risk but do not lock in the CBAM cost: certificates follow the auction average, not the futures price, so a gap remains. Banks and brokers also sell swaps on the CBAM price. Certificates themselves cannot be transferred.</li>
      </ul>

          </div>
        </details>
        <details className="group rounded-[10px] border border-line bg-surface px-5 py-1 open:pb-4">
          <summary className="cursor-pointer list-none py-3 font-cond text-lg font-semibold flex items-center justify-between gap-4">India&apos;s carbon stack<span className="text-ink-3 text-sm font-sans font-normal group-open:hidden">Expand</span><span className="text-ink-3 text-sm font-sans font-normal hidden group-open:inline">Collapse</span></summary>
          <div className="prose-cbam">
      <h3>Perform, Achieve &amp; Trade (PAT) and ESCerts</h3>
      <ul>
        <li>The National Mission for Enhanced Energy Efficiency (2008) runs PAT under the Energy Conservation Act 2001. Since 2012 it has set specific energy consumption (SEC) targets for designated consumers in 13 energy-intensive sectors, including iron &amp; steel, aluminium and cement.</li>
        <li>Over-achievers earn <strong>Energy Saving Certificates (ESCerts)</strong> (1 ESCert = 1 toe saved), traded on IEX/PXIL; under-achievers buy them or pay penalties. Prices have been volatile and mostly weak because of oversupply.</li>
        <li>PAT is an <em>energy</em> market, not a carbon market. It is being folded into the CCTS, and its targets are not a carbon price the EU would credit under CBAM Article 9.</li>
      </ul>
      <h3>Carbon Credit Trading Scheme (CCTS)</h3>
      <ul>
        <li>Legal basis: Energy Conservation (Amendment) Act 2022 and the CCTS notification of June 2023. BEE administers it, Grid-India is the registry, and CERC regulates trading.</li>
        <li><strong>Compliance mechanism:</strong> GHG-emission-intensity targets (tCO₂e per tonne of product), set in three-year cycles. Entities beating their target earn Carbon Credit Certificates (CCCs); laggards must buy them.</li>
        <li>Phasing: aluminium, cement, chlor-alkali and pulp &amp; paper were notified in Oct 2025; refining, petrochemicals and textiles in Jan 2026. <strong>Iron &amp; steel targets</strong> are still a draft (G.S.R. 517(E), 26 June 2026). No credit had traded by late December 2026; estimates for the first trade run from spring to the end of 2027.</li>
        <li><strong>Offset mechanism:</strong> voluntary registration of projects outside the compliance sectors, issuing CCCs under approved methodologies.</li>
        <li><strong>The CBAM link:</strong> an intensity scheme only creates an &quot;effectively paid&quot; carbon price on the tonnes above target. Since 16 November 2026 the EU lists CCTS as a scheme it can credit (Implementing Reg. (EU) 2026/2498). Only credits a plant buys count, output below the baseline counts as a rebate, and for steel only the part tied to direct emissions is relevant.</li>
      </ul>
      <h3>Disclosure and taxonomy</h3>
      <ul>
        <li><strong>BRSR / BRSR Core</strong> (SEBI): mandatory for the top 1,000 listed companies. BRSR Core KPIs, including GHG intensity, are subject to reasonable assurance or assessment, phasing up the market-cap ranking, with value-chain disclosure to follow.</li>
        <li><strong>Green Steel Taxonomy</strong> (Ministry of Steel, Dec 2024): steel below 2.2 tCO₂e per tonne of finished steel is &quot;green&quot;. Star ratings: 5★ below 1.6, 4★ 1.6–2.0, 3★ 2.0–2.2. The boundary is Scope 1, Scope 2 and part of Scope 3, which differs from CBAM&apos;s.</li>
      </ul>

          </div>
        </details>
        <details className="group rounded-[10px] border border-line bg-surface px-5 py-1 open:pb-4">
          <summary className="cursor-pointer list-none py-3 font-cond text-lg font-semibold flex items-center justify-between gap-4">India vs EU at a glance<span className="text-ink-3 text-sm font-sans font-normal group-open:hidden">Expand</span><span className="text-ink-3 text-sm font-sans font-normal hidden group-open:inline">Collapse</span></summary>
          <div className="prose-cbam">
      <table tabIndex={0}>
        <thead><tr><th /><th>EU ETS + CBAM</th><th>India CCTS</th></tr></thead>
        <tbody>
          <tr><td>Design</td><td>Absolute cap-and-trade</td><td>Intensity baseline-and-credit</td></tr>
          <tr><td>Price signal</td><td>€75–85/t (2026, by quarter)</td><td>No trade yet; industry body CII expects US$5–10</td></tr>
          <tr><td>Steel coverage</td><td>Full, with free allocation phasing out to 2034</td><td>Draft targets, not final</td></tr>
          <tr><td>Border measure</td><td>CBAM from 2026</td><td>None</td></tr>
          <tr><td>MRV</td><td>Accredited verification, installation level</td><td>BEE-accredited carbon verification agencies</td></tr>
          <tr><td>Revenue</td><td>EU / Member State budgets</td><td>Flows between covered entities</td></tr>
        </tbody>
      </table>

          </div>
        </details>
        <details className="group rounded-[10px] border border-line bg-surface px-5 py-1 open:pb-4">
          <summary className="cursor-pointer list-none py-3 font-cond text-lg font-semibold flex items-center justify-between gap-4">Compliance vs voluntary markets<span className="text-ink-3 text-sm font-sans font-normal group-open:hidden">Expand</span><span className="text-ink-3 text-sm font-sans font-normal hidden group-open:inline">Collapse</span></summary>
          <div className="prose-cbam">
      <ul>
        <li><strong>Compliance markets</strong> (EU ETS, CCTS compliance, CORSIA for airlines) create legal obligations. Their units are regulated instruments.</li>
        <li><strong>Voluntary carbon markets</strong> (Verra VCS, Gold Standard; integrity labels from ICVCM&apos;s Core Carbon Principles): companies buy offsets to back voluntary claims. India has historically been one of the largest suppliers (renewables, cookstoves), which has drawn integrity criticism.</li>
        <li><strong>Paris Article 6.2/6.4</strong>: country-to-country transfers (ITMOs) require corresponding adjustments. India has listed activities it will authorise for transfer, mainly advanced technologies, and keeps cheap abatement for its own NDC.</li>
        <li><strong>Offsets do not reduce CBAM.</strong> CBAM prices the embedded emissions of the product. Buying credits changes neither the verified intensity nor the certificates owed.</li>
      </ul>

          </div>
        </details>
        <details className="group rounded-[10px] border border-line bg-surface px-5 py-1 open:pb-4">
          <summary className="cursor-pointer list-none py-3 font-cond text-lg font-semibold flex items-center justify-between gap-4">CORSIA<span className="text-ink-3 text-sm font-sans font-normal group-open:hidden">Expand</span><span className="text-ink-3 text-sm font-sans font-normal hidden group-open:inline">Collapse</span></summary>
          <div className="prose-cbam">
      <p>
        ICAO&apos;s Carbon Offsetting and Reduction Scheme for International Aviation requires airlines to offset growth in international emissions above a baseline (85% of 2019) using eligible units. The voluntary pilot ran 2021–23, and phase 1 runs 2024–26. India has not volunteered; it becomes subject from the mandatory phase in 2027 (with exemptions for small and developing states).
        For Indian sellers of credits, CORSIA phase-1 eligibility needs host-country authorisation and corresponding adjustment, which links it to India&apos;s Article 6 choices.
      </p>

          </div>
        </details>
        <details className="group rounded-[10px] border border-line bg-surface px-5 py-1 open:pb-4">
          <summary className="cursor-pointer list-none py-3 font-cond text-lg font-semibold flex items-center justify-between gap-4">Net zero at firm level: a worked calculation<span className="text-ink-3 text-sm font-sans font-normal group-open:hidden">Expand</span><span className="text-ink-3 text-sm font-sans font-normal hidden group-open:inline">Collapse</span></summary>
          <div className="prose-cbam">
      <p>Take an illustrative 20 Mt integrated steelmaker with Scope 1 of 2.1, Scope 2 of 0.25 and Scope 3 (upstream) of 0.45 tCO₂e per tonne in {baseYear}.</p>
      <ul>
        <li>Absolute footprint = (2.1 + 0.25 + 0.45) × 20 Mt = <strong>{abs.toFixed(1)} MtCO₂e</strong>.</li>
        <li>A straight-line path to net zero by {target} needs an average of <strong>{linear.toFixed(2)} MtCO₂e/yr</strong> of absolute cuts. That equals <strong>{((linear / abs) * 100).toFixed(1)}%</strong> of base-year emissions every year, while output in India is still growing about 7–8% a year.</li>
        <li>With 7% output growth, intensity must fall faster than absolute emissions. Holding emissions flat to 2030 already needs intensity to drop about 29% (1/1.07⁵ ≈ 0.71).</li>
        <li>A credible plan states: an absolute and intensity target, a base year, scope boundaries (CBAM, Green Steel Taxonomy and BRSR differ), a residual-emissions cap (SBTi: about 5–10%), and the role of removals versus offsets (only for residuals).</li>
      </ul>

          </div>
        </details>
        <details className="group rounded-[10px] border border-line bg-surface px-5 py-1 open:pb-4">
          <summary className="cursor-pointer list-none py-3 font-cond text-lg font-semibold flex items-center justify-between gap-4">Greenwashing: cases and lessons<span className="text-ink-3 text-sm font-sans font-normal group-open:hidden">Expand</span><span className="text-ink-3 text-sm font-sans font-normal hidden group-open:inline">Collapse</span></summary>
          <div className="prose-cbam">
      <ul>
        <li><strong>DWS (Deutsche Bank asset management), 2023:</strong> a US$19m SEC penalty over misstatements on ESG integration. Process claims need evidence.</li>
        <li><strong>KLM &quot;Fly Responsibly&quot;, Amsterdam court, 2024:</strong> ads implying sustainable flying through offsets were held misleading. Offsets cannot support &quot;sustainable&quot; claims.</li>
        <li><strong>HSBC, UK ASA, 2022:</strong> ads banned for omitting the bank&apos;s fossil-fuel financing. Selective disclosure counts as misleading.</li>
        <li><strong>India:</strong> the CCPA Guidelines for the Prevention and Regulation of Greenwashing (2024) and the ASCI environmental-claims guidelines now regulate vague claims such as &quot;green&quot;, &quot;eco-friendly&quot; and &quot;net zero&quot;.</li>
        <li><strong>Steel-specific risk:</strong> selling &quot;green steel&quot; on mass-balance or certificate bookkeeping. Quoting a BRSR intensity (corporate Scope 1+2) to EU buyers who need CBAM-boundary values. Calling a company &quot;carbon neutral&quot; on cheap offsets, which do nothing for CBAM. The protection is the same as for CBAM: installation-level, verified, boundary-explicit data.</li>
      </ul>

          </div>
        </details>
        <details className="group rounded-[10px] border border-line bg-surface px-5 py-1 open:pb-4">
          <summary className="cursor-pointer list-none py-3 font-cond text-lg font-semibold flex items-center justify-between gap-4">Actuarial and risk lens<span className="text-ink-3 text-sm font-sans font-normal group-open:hidden">Expand</span><span className="text-ink-3 text-sm font-sans font-normal hidden group-open:inline">Collapse</span></summary>
          <div className="prose-cbam">
      <ul>
        <li>Treat CBAM as a stochastic liability: cumulative cost = Σ volume × chargeable intensity(t) × price(t). Price paths can be simulated (for example, mean-reverting log-price), and the result reported as P50, P95 and CVaR of 2026–34 cash outflow. The model page does this for each producer.</li>
        <li>Deep-decarbonisation capex is a real option. Waiting has value while H₂ costs fall, but waiting loses value as free allocation drops in 2030–34. The model page values that right to wait.</li>
      </ul>
          </div>
        </details>
      </div>
    </div>
  );
}
