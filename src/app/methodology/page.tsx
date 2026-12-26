import { ChevronDown } from "lucide-react";
import type { Metadata } from "next";
import { PRODUCERS, LEVERS, PRODUCTS, COMPETITORS, PEER_DEFAULTS, TRADED_INDIA_DDP, benchmarkFor } from "@/lib/data";
import { ANALYSTS_2027, PRICE_2026, PRICE_BASIS, YEARS, cbamCostPerTonne, cbamFactor, defaultMarkup } from "@/lib/cbam";
import { LINES } from "@/lib/india";
import { DEFAULT_SCENARIO, deliveredCost, producerCost } from "@/lib/model";
import { facts } from "@/lib/storyline";
import FormulaFlow from "@/components/consulting/FormulaFlow";
import { PageHeader } from "@/components/consulting/core";

export const metadata: Metadata = { title: "Methodology", description: "Formulas, rule tables, confidence grades and sources behind the CBAM India model." };

const pct1 = (n: number) => `${(n * 100).toFixed(1)}%`;

export default function Methodology() {
  const f = facts();
  const { eur, bn, pct } = f.fmt;
  const at71 = cbamCostPerTonne({ year: 2026, mode: "default", defaultValue: 4.28, actual: 0, benchmark: 1.37, price: 71 }).net;
  const steel = PRODUCERS.filter((p) => p.sector === "steel"), vol = steel.reduce((a, p) => a + p.euVolume.value, 0);
  const at80 = steel.reduce((a, p) => a + producerCost(p, DEFAULT_SCENARIO, "actual", { year: 2034, price: 80 }).net * p.euVolume.value, 0) / vol;
  return (
    <div>
    <div className="mb-10"><PageHeader title="Methodology: one formula, tested, with every input graded" lede="The legal formula, the inputs behind it, and what we are not sure about." /><FormulaFlow /><p className="text-sm text-ink-2 mt-4">The same formula in a spreadsheet you can audit: <a href="/cbam-india-model.xlsx" download className="text-s1i underline underline-offset-2">download the Excel model</a> (Inputs, Rules, Calc with live formulas, Outputs).</p></div>
    <article className="prose-cbam max-w-3xl">
      <h2>Core formula (definitive period)</h2>
      <p><code>certificates/t = max(0, E_applied − F_t × CSCF_t × B)</code></p>
      <p><code>E_applied = verified actual</code>, or <code>India default × (1 + mark-up_t)</code> when the data is unverified</p>
      <p><code>CBAM €/t = certificates × P_t − Article 9 origin-carbon-price credit</code> · <code>exporter EBITDA hit = CBAM €/t × pass-through</code></p>
      <ul>
        <li>B is the CBAM benchmark (Implementing Reg. 2025/2620, Column B) for the CN code, weighted by each producer&apos;s route shares:{" "}
          {(["steel", "aluminium"] as const).map((k) => <span key={k}>CN {PRODUCTS[k].cn}: {PRODUCTS[k].benchmarks.map((b) => `${b.route} ${b.value}`).join(", ")}; India default {PRODUCTS[k].defaultValue.value}. </span>)}
        </li>
        <li>On default values the EU assigns India the blast-furnace route, so every Indian mill gets the 1.370 t benchmark for hot-rolled steel. A mill&apos;s own route counts only with verified data.</li>
        <li>Verified goods legally use Column A plus the benchmark of each input (iron, sinter, crude steel). No mill publishes the inputs that needs, so we use Column B. The two agree to within about ±0.1 t per tonne, or about 3% of the verified cost.</li>
        <li>CSCF (the cross-sectoral correction factor) is 100% for each year 2026–30 (Implementing Decision (EU) 2026/1862) and held there afterwards.</li>
        <li>Benchmarks after 2026 are provisional. The EU should update them for imports from 1 January 2027 (Reg. (EU) 2025/2620, recital 10); no update had been published by 25 December 2026.</li>
        <li>Iron &amp; steel and aluminium count direct emissions only (Annex II); cement and fertilisers also count indirect emissions. The &quot;indirect stress test&quot; adds each producer&apos;s electricity emissions to E while keeping the benchmark unchanged. It is hypothetical.</li>
        <li>The Article 9 credit is the price paid in India × all embedded emissions, valued at the year&apos;s average certificate price (Reg. (EU) 2026/2498, Art. 7). It is not scaled down for free allocation. Capping it at the CBAM cost is our choice. Goods on default values get none, because the Commission has set no default carbon price for India.</li>
        <li>The engine reproduces the Commission&apos;s example (1.2 t embedded, benchmark 1.0, 2026 → 0.225 t) and the €277.60/t default cost for Indian HR flat steel at €82.32. Both are unit-tested. Other tools give the same €277.60 because they apply the same legal formula, so that confirms our arithmetic and nothing more.</li>
        <li>Price: {PRICE_BASIS}. The futures path is the one the ECB used in its December 2026 projections. It sits just below the {ANALYSTS_2027.low} to {ANALYSTS_2027.high} euro range analysts published for 2027.</li>
      </ul>

      <details className="fold group border-t border-line">
        <summary className="flex items-center justify-between gap-4 py-3"><h2 className="!m-0 !text-xl">The headline: all Indian steel</h2><ChevronDown aria-hidden size={18} className="shrink-0 text-ink-3 transition-transform group-open:rotate-180" /></summary>
        <div className="pb-5">
      <p>The total is the sum over {LINES.length} product lines of tonnes × (default value × mark-up − free allocation) × price. Each line averages the official values of its 8-digit codes, weighted by what India shipped in 2025.</p>
      <ul>
        <li>Volumes are 2025 imports (Eurostat, {(f.quota.before / 1000).toFixed(2)} Mt), held flat. Starting from 2023 or 2024 changes the total by less than €0.3bn, because the quota binds in every case.</li>
        <li>Lines with an Indian quota are cut to that quota, which leaves {(f.quota.after / 1000).toFixed(2)} Mt a year from 2027 and half the effect in 2026. The duty above it is 50%, so we assume those tonnes do not ship. India can win more from a shared quota; if it never ran out, the bill would be {bn(f.india.high)}.</li>
        <li>Coated and electrical sheet are pooled where customs data cannot separate two quotas (4.A and 4.B).</li>
        <li>The figure is undiscounted. At 10% a year it is {bn(f.india.discounted)}. {pct(f.india.unmeasured)} comes from stainless, alloy, tubes, pig iron, ferro-alloys and articles, for which no Indian mill has published measured emissions. That is why we give no verified total.</li>
        <li>The 50% pass-through is an assumption. No producer publishes its share, and both sides of the market say the other should pay.</li>
      </ul>
        </div>
      </details>
      <details className="fold group border-t border-line">
        <summary className="flex items-center justify-between gap-4 py-3"><h2 className="!m-0 !text-xl">How our number compares</h2><ChevronDown aria-hidden size={18} className="shrink-0 text-ink-3 transition-transform group-open:rotate-180" /></summary>
        <div className="pb-5">
      <p>Sandbag put the cost of CBAM on Indian steel at €734m. October&apos;s headline here was €14.7bn, 20 times as much. Both can be right, because they answer different questions:</p>
      <table tabIndex={0}>
        <thead><tr><th>Difference</th><th>Factor</th></tr></thead>
        <tbody>
          <tr><td>Nine years (2026–34) against one (2034)</td><td>× 6.9</td></tr>
          <tr><td>Default values against real emissions</td><td>× 2.5</td></tr>
          <tr><td>Carbon price in 2034: €104 against €80</td><td>× 1.3</td></tr>
          <tr><td>Volume: 3.65 Mt against 4.00 Mt</td><td>× 0.91</td></tr>
          <tr><td>Emissions per tonne</td><td>× 0.98</td></tr>
        </tbody>
      </table>
      <table tabIndex={0}>
        <thead><tr><th>Estimate</th><th>What it says</th><th>Independent of ours?</th></tr></thead>
        <tbody>
          <tr><td>Sandbag, August 2026</td><td>In 2034 at €80: €762m gross (€734m steel), €407m if exporters reroute, €79m after higher EU prices</td><td>Yes</td></tr>
          <tr><td>ICRIER, Working Paper 433</td><td>EU imports of Indian iron and steel fall by up to 24%</td><td>Yes. We do not model lost trade</td></tr>
          <tr><td>The legal formula (Deloitte, 2026)</td><td>€239 a tonne for India on default values at a €71 price. Our engine gives {eur(at71)}</td><td>Same rules, so it checks arithmetic only</td></tr>
          <tr><td>Asia Research &amp; Engagement</td><td>JSW €130–160m and Tata €90–130m in 2030</td><td>No. We took some mill volumes from it</td></tr>
          <tr><td>EY; Centre for Responsible Business</td><td>EY: $55–65 a tonne rising to $145 by 2034. CRB: about €270 a tonne on default values</td><td>No. EY summarises other studies; CRB cites a site we also used</td></tr>
        </tbody>
      </table>
      <p>In 2034 at €80 our verified average is {eur(at80)} a tonne against Sandbag&apos;s €184. Free allocation is zero by then, so the match checks average emissions only. It does not prove the model.</p>
        </div>
      </details>
      <details className="fold group border-t border-line">
        <summary className="flex items-center justify-between gap-4 py-3"><h2 className="!m-0 !text-xl">Rule tables</h2><ChevronDown aria-hidden size={18} className="shrink-0 text-ink-3 transition-transform group-open:rotate-180" /></summary>
        <div className="pb-5">
      <table tabIndex={0}>
        <thead><tr><th>Year</th>{YEARS.map((y) => <th key={y}>{y}</th>)}</tr></thead>
        <tbody>
          <tr><td>CBAM factor (law)</td>{YEARS.map((y) => <td key={y}>{pct1(cbamFactor(y, "law"))}</td>)}</tr>
          <tr><td>COM(2026) 616 (proposal)</td>{YEARS.map((y) => <td key={y}>{pct1(cbamFactor(y, "proposal"))}</td>)}</tr>
          <tr><td>Default mark-up</td>{YEARS.map((y) => <td key={y}>{pct1(defaultMarkup(y))}</td>)}</tr>
        </tbody>
      </table>
        </div>
      </details>
      <details className="fold group border-t border-line">
        <summary className="flex items-center justify-between gap-4 py-3"><h2 className="!m-0 !text-xl">Confidence grades</h2><ChevronDown aria-hidden size={18} className="shrink-0 text-ink-3 transition-transform group-open:rotate-180" /></summary>
        <div className="pb-5">
      <table tabIndex={0}>
        <tbody>
          <tr><td><strong>A</strong></td><td>CBAM-verified installation data (none public yet)</td></tr>
          <tr><td><strong>B</strong></td><td>Regulation, official prices or assured company filings</td></tr>
          <tr><td><strong>C</strong></td><td>Company disclosure or trade statistics</td></tr>
          <tr><td><strong>D</strong></td><td>Analyst estimate or derived value (e.g. CCTS plant baseline × 0.85 assumed direct share)</td></tr>
          <tr><td><strong>E</strong></td><td>EU default value</td></tr>
        </tbody>
      </table>
        </div>
      </details>
      <details className="fold group border-t border-line">
        <summary className="flex items-center justify-between gap-4 py-3"><h2 className="!m-0 !text-xl">Producer inputs</h2><ChevronDown aria-hidden size={18} className="shrink-0 text-ink-3 transition-transform group-open:rotate-180" /></summary>
        <div className="pb-5">
      <table tabIndex={0}>
        <thead><tr><th>Producer</th><th>Sector</th><th>Benchmark</th><th>Direct t/t</th><th>Indirect t/t</th><th>EU Mt</th><th>Output Mt</th><th>EBITDA €/t</th><th>Sources</th></tr></thead>
        <tbody>
          {PRODUCERS.map((p) => (
            <tr key={p.id}>
              <td>{p.name}</td><td>{p.sector}</td><td>{benchmarkFor(p).toFixed(3)}</td>
              <td>{p.actualDirect.value} ({p.actualDirect.confidence})</td>
              <td>{p.indirect.value} ({p.indirect.confidence})</td>
              <td>{p.euVolume.value} ({p.euVolume.confidence})</td>
              <td>{p.production.value} ({p.production.confidence})</td>
              <td>{p.ebitdaEUR.value} ({p.ebitdaEUR.confidence})</td>
              <td className="text-xs">{p.actualDirect.source}; {p.euVolume.source}; {p.production.source}; {p.ebitdaEUR.source}</td>
            </tr>
          ))}
        </tbody>
      </table>
        </div>
      </details>
      <details className="fold group border-t border-line">
        <summary className="flex items-center justify-between gap-4 py-3"><h2 className="!m-0 !text-xl">Lever economics</h2><ChevronDown aria-hidden size={18} className="shrink-0 text-ink-3 transition-transform group-open:rotate-180" /></summary>
        <div className="pb-5">
      <p>
        Per tonne of capacity: capex in 2026, then benefits from 2027 over the lever&apos;s life at a 10% discount rate.
        Annual benefit = avoided certificates × price × pass-through × EU share of output (or 100% for a dedicated EU line) + CCTS credit price × (direct + indirect cut) + green premium × direct cut × EU share − OPEX delta.
        The avoided-certificate saving is capped at the certificates actually owed. MAC = (annualised capex + OPEX delta) ÷ tCO₂ cut, excluding carbon revenues.
      </p>
      <table tabIndex={0}>
        <thead><tr><th>Lever</th><th>Sector</th><th>Direct cut</th><th>Scope 2 cut</th><th>Capex €/t</th><th>OPEX Δ €/t</th><th>Life</th><th>TRL</th></tr></thead>
        <tbody>{LEVERS.map((l) => <tr key={l.id}><td>{l.name}</td><td>{l.sector}</td><td>{l.abatement}</td><td>{l.scope2Cut}</td><td>{l.capex}</td><td>{l.opexDelta}</td><td>{l.life}</td><td>{l.trl}</td></tr>)}</tbody>
      </table>
      <p>Lever ranges are D-grade, drawn from the IEA Iron &amp; Steel Technology Roadmap, the Ministry of Steel&apos;s &quot;Greening the Steel Sector in India&quot; (2024) and TERI/CSTEP studies, adjusted for Indian LNG, scrap and H₂ costs.</p>
        </div>
      </details>
      <details className="fold group border-t border-line">
        <summary className="flex items-center justify-between gap-4 py-3"><h2 className="!m-0 !text-xl">Carbon-price risk (Monte Carlo)</h2><ChevronDown aria-hidden size={18} className="shrink-0 text-ink-3 transition-transform group-open:rotate-180" /></summary>
        <div className="pb-5">
      <p>
        Prices follow the scenario path with a mean-reverting log deviation: <code>ln P_t = ln(path_t) + y_t − var(y_t)/2</code>, <code>y_t+1 = (1 − κ) y_t + σ ε</code>, with y fixed at 0 in 2026 because that year&apos;s prices are known. A variance correction keeps the simulated average on the path.
        Defaults: κ 0.3, σ 30%/yr (ESMA&apos;s daily figures for EU allowances work out at about 30%, 35% and 24% a year for 2023, 2024 and 2025), 2,000 paths and a fixed seed, so results are reproducible. We report P5, P50, P95 and CVaR95 (the mean of the worst 5%) of the 2026–34 exporter exposure.
        With σ = 0 the model collapses exactly to the deterministic case (unit-tested).
      </p>
        </div>
      </details>
      <details className="fold group border-t border-line">
        <summary className="flex items-center justify-between gap-4 py-3"><h2 className="!m-0 !text-xl">Sensitivity (tornado)</h2><ChevronDown aria-hidden size={18} className="shrink-0 text-ink-3 transition-transform group-open:rotate-180" /></summary>
        <div className="pb-5">
      <p>Each driver moves independently around the current scenario: certificate price ±20%, growth after 2029 ±2 pp, direct intensity ±20%, EU volume ±20%, pass-through from 30% to 100% (nobody publishes it), and the free-allocation path law ↔ COM(2026) 616. Bars are sorted by swing.</p>
        </div>
      </details>
      <details className="fold group border-t border-line">
        <summary className="flex items-center justify-between gap-4 py-3"><h2 className="!m-0 !text-xl">Delivered-cost crossover</h2><ChevronDown aria-hidden size={18} className="shrink-0 text-ink-3 transition-transform group-open:rotate-180" /></summary>
        <div className="pb-5">
      <p>Delivered cost = price at an EU port × (1 + trade-defence duty) + CBAM at each certificate price. Port prices are December 2026 trade reports (grade C); competitor emissions are estimates (grade D). The EU mill&apos;s price already includes its carbon cost, so its line is flat. In practice it would move with the carbon price, which would push India&apos;s crossover higher.</p>
      <p>A check from the market: Fastmarkets reported Indian coil in Spain at €{TRADED_INDIA_DDP} a tonne, duty paid, on 2–3 December 2026. Our verified case gives {eur(deliveredCost(COMPETITORS[0], PRICE_2026, 2026, "law"))} and the default case {eur(deliveredCost(COMPETITORS[1], PRICE_2026, 2026, "law"))}, so buyers already price Indian coil as if it were verified.</p>
      <table tabIndex={0}>
        <thead><tr><th>Origin</th><th>EU port price €/t</th><th>Trade duty</th><th>tCO₂/t</th><th>Benchmark</th><th>Note</th></tr></thead>
        <tbody>{COMPETITORS.map((c) => <tr key={c.origin}><td>{c.origin}</td><td>{c.cfr}</td><td>{c.duty ? `${(c.duty * 100).toFixed(1)}%` : "none"}</td><td>{c.intensity.toFixed(2)}</td><td>{c.benchmark}</td><td>{c.note}</td></tr>)}</tbody>
      </table>
        </div>
      </details>
      <details className="fold group border-t border-line">
        <summary className="flex items-center justify-between gap-4 py-3"><h2 className="!m-0 !text-xl">Country default values</h2><ChevronDown aria-hidden size={18} className="shrink-0 text-ink-3 transition-transform group-open:rotate-180" /></summary>
        <div className="pb-5">
      <p>From Implementing Reg. (EU) 2026/1740, Annex I, before the mark-up. Steel is CN 7208, aluminium 7601, cement 2523 29.</p>
      <table tabIndex={0}>
        <thead><tr><th>Sector</th><th>Country</th><th>Default tCO₂/t</th></tr></thead>
        <tbody>{(["steel", "aluminium", "cement"] as const).flatMap((k) => PEER_DEFAULTS[k].map((x) => <tr key={k + x.country}><td>{k}</td><td>{x.country}</td><td>{x.value}</td></tr>))}</tbody>
      </table>
        </div>
      </details>
      <details className="fold group border-t border-line">
        <summary className="flex items-center justify-between gap-4 py-3"><h2 className="!m-0 !text-xl">Other methods</h2><ChevronDown aria-hidden size={18} className="shrink-0 text-ink-3 transition-transform group-open:rotate-180" /></summary>
        <div className="pb-5">
      <ul>
        <li><strong>Carbon price designs:</strong> credit per tonne = min(CBAM cost, price × emissions × share covered). The share is zero for an export levy, 5.6% for CCTS (the average cut in the draft steel targets) and all of it for a price on all output. Tonnes are what India can ship inside the quota, at the five mills&apos; average verified emissions.</li>
        <li><strong>Downstream radar:</strong> 2025 EU imports by 4-digit heading (Eurostat). Cost = tonnes × max(0, E − F_t × B) × P with the official default and benchmark of each heading, or 2.2 t verified for steel. Headings that join in 2028 have no default yet, so they use hot-rolled steel&apos;s values on the whole heading: an upper bound.</li>
        <li><strong>Plant allocation:</strong> two markets with linear margins. The EU net premium per plant = premium − pass-through × plant CBAM, with plant benchmarks weighted by DRI share. Greedy allocation under the cap is exactly optimal (checked against brute force in tests).</li>
        <li><strong>H₂ real option:</strong> a CRR binomial lattice on the certificate price (u = e^σ, centred on the scenario path, 10% discount). It is an American option to invest 2026–34. Project value at exercise = 25 years of avoided CBAM on a dedicated EU line × pass-through + green premium − an H₂ OPEX premium that falls with the H₂ cost, minus capex. The new line earns the lower DRI benchmark (0.481). After exercise, prices follow scenario growth. The trigger we quote is the certificate price at which building in 2034, the last year modelled, breaks even.</li>
        <li><strong>Cement:</strong> indirect emissions are charged by law. Defaults (1.48 t) are taken as already covering them. Intensities are on an OPC basis (CN 2523 29); blended cements fall under other CN codes.</li>
      </ul>
        </div>
      </details>
      <details open className="fold group border-t border-line">
        <summary className="flex items-center justify-between gap-4 py-3"><h2 className="!m-0 !text-xl">Known limitations</h2><ChevronDown aria-hidden size={18} className="shrink-0 text-ink-3 transition-transform group-open:rotate-180" /></summary>
        <div className="pb-5">
      <ul>
        <li>Volumes are held flat to 2034. Lost trade, price changes in Europe and new Indian quota are not modelled.</li>
        <li>The five-mill figures use hot-rolled coil for every tonne. Coated and stainless products differ; the all-India total prices each product on its own.</li>
        <li>Mill emissions are the draft CCTS plant baselines × 0.85, an assumed direct share. Company filings imply 0.90 to 0.98 for three of the five, and the CCTS boundary differs from CBAM&apos;s. Jindal Steel&apos;s own totals imply a higher figure than it files; our high case is 3.1 t.</li>
        <li>No mill publishes its EU tonnes. Our volumes are estimates kept below each company&apos;s total exports, and they only weight the averages.</li>
        <li>Company Scope 1+2 figures on the ESG page use wider boundaries than the direct emissions used here, so the two do not match.</li>
        <li>The headline numbers on this site are computed by the model and tested. Scores, plan dates and some context figures are typed.</li>
      </ul>
        </div>
      </details>
    </article>
    </div>
  );
}
