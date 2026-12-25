// /llms.txt: a plain-text guide to this site for AI assistants (llmstxt.org convention). Generated from the engine.
import { faq } from "@/lib/faq";

export const dynamic = "force-static";
const BASE = "https://cbam-india.vercel.app";

export function GET() {
  const pages: [string, string, string][] = [
    ["/", "Summary", "the answer: the bill to 2034, its range, a scorecard of five mills and five recommendations"],
    ["/changes", "What changed", "how the headline moved from €14.7bn (October 2026) to this edition, withdrawn claims, and a tracker of CBAM rules by status"],
    ["/approach", "Approach", "issue tree, hypotheses tested, workplan and data confidence"],
    ["/industry", "Industry", "India's EU quota by product, cost by product, default values for 12 origins, risk matrix of five mills"],
    ["/model", "Model", "interactive CBAM calculator for 10 producers: exposure, Monte Carlo risk, delivered-cost crossover, levers, plant allocation"],
    ["/roadmap", "Roadmap", "cost of one tonne after each move, twelve moves with owners and dates, KPIs and six risks"],
    ["/desk", "Carbon Desk", "certificates owed by an example mill, hedge cover, 10-day value at risk, the 2027 quarter-end holding rule under the law in force and the agreed amendment, hedging instruments and a contract clause"],
    ["/policy", "Policy & MSMEs", "three Indian carbon-price designs and what the EU would credit, downstream radar, MSME per-unit calculator"],
    ["/esg", "ESG & carbon markets", "carbon-price ladder, disclosure frameworks, producer ESG scorecard, net-zero paths, greenwashing tests"],
    ["/methodology", "Methodology", "the CBAM formula, legal sources and confidence grades"],
    ["/sources", "Sources", "every source with its grade"],
    ["/cbam-india-model.xlsx", "Excel model", "live formulas: ten producers, the bill on all Indian steel by product, and the Carbon Desk example"],
    ["/data/india-cbam.csv", "Data (CSV)", "all Indian steel sold to the EU, by product and year: default value, benchmark, certificate price, cost per tonne, tonnes and bill"],
    ["/CBAM-India-what-changed.pdf", "What changed (PDF)", "the October-to-January bridge, withdrawn claims and the rule tracker on two pages"],
  ];
  const body = [
    "# CBAM India",
    "",
    "> An engagement-style analysis of the EU Carbon Border Adjustment Mechanism (CBAM) for Indian steel, aluminium and cement exporters: what it costs, who is exposed, what to do, and what India's government can do. First published 31 October 2026; January 2027 edition. Prepared by Shreshtha and DogInfantry. Headline numbers are computed from a unit-tested model of the regulation (Regulation (EU) 2023/956 and its implementing acts).",
    "",
    "## Pages",
    ...pages.map(([p, t, d]) => `- [${t}](${BASE}${p}): ${d}`),
    "",
    "## Key answers",
    ...faq().flatMap((x) => [`### ${x.q}`, x.a, ""]),
    "## Notes",
    "- Producer intensities and some volumes are analyst estimates (grade D); company disclosures are grade B–C. See /sources.",
    "- Not investment advice. Source code: https://github.com/nightraven4545/cbam-india",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
