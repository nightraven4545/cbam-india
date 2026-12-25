import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/consulting/core";
import { Exhibit } from "@/components/consulting/Exhibit";
import CliffChart from "@/components/pages/CliffChart";
import MiniWaterfall from "@/components/pages/MiniWaterfall";
import { billByYear } from "@/lib/india";
import { facts, hypotheses } from "@/lib/storyline";

export const metadata: Metadata = { title: "Case study", description: "How I approached the EU CBAM question for Indian steel: the problem, the method, three insights and what I would do next." };

export default function CaseStudy() {
  const f = facts();
  const { eur, bn, bn0, pct } = f.fmt;
  const bill = billByYear();
  const hs = hypotheses();
  const wrong = hs.filter((h) => h.verdict !== "confirmed").length;
  return (
    <div className="max-w-[880px]">
      <PageHeader title="Case study: pricing Europe's carbon border for Indian industry"
        lede="A three-minute read on how I framed the problem, what the numbers showed, and what I would do with another month." />

      <div className="prose-cbam">
        <h2>The problem</h2>
        <p>
          From January 2026, EU importers of steel, aluminium and cement pay for the carbon embedded in what they buy. The legal bill lands on the importer, and some of it comes back to the Indian exporter through a lower price.
          The brief I set myself was to work out how big that bill is, which mills are most exposed, and which responses pay back first.
        </p>
        <p>
          Most published estimates multiply emissions by the EU carbon price. The regulation does something different: it charges only what sits above a benchmark, scaled by a free-allocation factor that falls from 97.5% in 2026 to zero in 2034. Getting that one formula right changes every answer downstream.
        </p>

        <h2>How I approached it</h2>
        <ul>
          <li><strong>One key question, four branches.</strong> How big is the exposure; who is most exposed and why; which levers restore margin; and what government should do. The <Link href="/approach">issue tree</Link> shows each branch and the analysis that answers it.</li>
          <li><strong>Hypotheses first.</strong> I wrote down eight beliefs before building anything. {wrong} of the {hs.length} turned out wrong or needed refining.</li>
          <li><strong>Build the regulation as code.</strong> The CBAM formula, the phase-out schedule and the default-value mark-ups are a small TypeScript engine with unit tests that reproduce the European Commission&apos;s own worked example.</li>
          <li><strong>Grade every input.</strong> Regulation and official prices are grade B, company disclosures and trade statistics grade C, my own estimates grade D. The <Link href="/sources">sources page</Link> lists each one.</li>
        </ul>
      </div>

      <div className="grid gap-6 my-8">
        <Exhibit title={`On default values the bill climbs from ${bn(bill[0].total)} in 2026 to ${bn(bill[8].total)} in 2034`} subtitle="Yearly CBAM bill on all Indian steel sold to the EU, inside the EU quota, by product">
          <CliffChart bill={bill} flat={f.flat} />
        </Exhibit>
      </div>

      <div className="prose-cbam">
        <h2>What the numbers showed</h2>
        <ol>
          <li><strong>Most of the cost is a tax on missing data.</strong> Unverified Indian hot-rolled coil is charged on a default of 4.28 tCO₂/t plus a mark-up, about {eur(f.defaultPerT)}/t in 2026. The same tonne with verified data costs about {eur(f.verifiedPerT)}/t on average across the five largest mills. Over 2026–34 verified data removes {pct(f.verifyShare)} of the cost per tonne.</li>
          <li><strong>Renewable power does not cut steel CBAM today.</strong> Steel and aluminium are charged on direct emissions only, so a renewable power deal helps with India&apos;s own carbon market and with buyers, but not with the border charge. For aluminium it works as insurance against the rule changing.</li>
          <li><strong>Two of my October recommendations did not survive.</strong> I had suggested a carbon price on exports and sending the cleanest plants&apos; steel to Europe. The EU now gives no credit for the first and has agreed a rule against the second. The <Link href="/changes">What changed</Link> page shows how the headline moved from €14.7bn to about {bn0(f.india.base)}, including one error of my own.</li>
        </ol>
      </div>

      <div className="grid gap-6 my-8">
        <Exhibit title={`On one tonne, verified data and plant work cut the average cost from ${eur(f.vas.onDefaults)} to ${eur(f.vas.residual)}`} subtitle="CBAM per tonne of hot-rolled coil, 2026–34 average, € per tonne, moves applied in order">
          <MiniWaterfall steps={f.vas.steps} />
        </Exhibit>
      </div>

      <div className="prose-cbam">
        <h2>What I would do with another month</h2>
        <ul>
          <li>Replace the remaining grade-D inputs (plant-level intensities) with verified CBAM reports, once the first declarations are filed in September 2027.</li>
          <li>Interview two or three EU buyers on how they are actually splitting the cost in contracts. Pass-through is the most important number nobody publishes.</li>
          <li>Extend the downstream radar to 8-digit product lines once the 2028 list is adopted.</li>
        </ul>

        <h2>What I built</h2>
        <p>
          A Next.js site deployed on Vercel. The regulation and every exhibit come from one unit-tested engine. There is a Monte Carlo price model, a real-option valuation of hydrogen steelmaking, a plant-allocation tool, and an <a href="/cbam-india-model.xlsx" download>Excel version</a> with live formulas. Every page passes automated WCAG AA checks in light and dark mode.
        </p>
        <p><Link href="/">Read the executive summary</Link> · <Link href="/deck">See the deck</Link> · <Link href="/model">Try the model</Link></p>
      </div>
    </div>
  );
}
