import type { Metadata } from "next";
import { PageHeader } from "@/components/consulting/core";
import TreeDiagram from "@/components/consulting/TreeDiagram";
import { HypothesisScorecard, Toc, Workflow } from "@/components/consulting/ApproachParts";
import { Exhibit, MoreEvidence } from "@/components/consulting/Exhibit";
import { Plan } from "@/components/pages/ApproachCharts";
import { COMPETITORS, PRODUCERS, LEVERS, PEER_DEFAULTS, DOWNSTREAM } from "@/lib/data";
import { LINES } from "@/lib/india";
import { WORKPLAN, hypotheses, issueTree } from "@/lib/storyline";

export const metadata: Metadata = { title: "Approach", description: "Issue tree, hypotheses, workplan and data confidence behind the CBAM India analysis." };


export default function Approach() {
  const hs = hypotheses();
  // Data confidence: count every sourced input by grade.
  const grades: Record<string, number> = { A: 0, B: 0, C: 0, D: 0, E: 0 };
  for (const p of PRODUCERS) for (const k of ["production", "euVolume", "actualDirect", "indirect", "ebitdaEUR"] as const) grades[p[k].confidence]++;
  grades.B += 4; // CBAM factor path, mark-ups, certificate prices, quota (regulation)
  grades.E += Object.values(PEER_DEFAULTS).flat().length;
  grades.C += DOWNSTREAM.length; // Eurostat trade statistics
  grades.D += LEVERS.length + PRODUCERS.reduce((a, p) => a + (p.plants?.length ?? 0), 0); // one per lever and per plant
  grades.C += COMPETITORS.length;
  grades.B += LINES.length; // official defaults and benchmarks per product line
  grades.C += LINES.length; // Eurostat volumes per product line
  const total = Object.values(grades).reduce((a, b) => a + b, 0);
  const GRADE_TXT: Record<string, [string, string]> = {
    A: ["Verified installation data", "Not yet public for any Indian producer: the first verified 2026 declarations are due by 30 Sep 2027"],
    B: ["Regulation and official prices", "Already the strongest possible source"],
    C: ["Company disclosures and trade statistics", "Reconcile BRSR to the CBAM installation boundary"],
    D: ["Analyst estimates", "Replace with plant-level CBAM reports and company export splits"],
    E: ["EU default values", "Correct by design: these are what unverified goods are charged"],
  };
  const GRADE_C: Record<string, string> = { A: "var(--s3)", B: "var(--s1)", C: "#5b93dd", D: "var(--s2)", E: "var(--neutral)" };

  const wrong = hs.filter((h) => h.verdict !== "confirmed").length;
  const TOC = [
    { id: "workflow", label: "The five steps" }, { id: "tree", label: "Issue tree" }, { id: "hypotheses", label: "Hypotheses tested" },
    { id: "plan", label: "Six-week plan" }, { id: "confidence", label: "Data confidence" },
  ];
  return (
    <div>
      <PageHeader step="question" photo="coils" title="How we take a mill from question to decision"
        lede="Five steps, each with something you can hold at the end. We ran them here on public data. With your plant data, our estimates become your real numbers." />
    <div className="xl:grid xl:grid-cols-[1fr_190px] xl:gap-10">
      <div className="min-w-0">

        <section id="workflow" className="scroll-mt-20 space-y-4">
          <Exhibit n={1} title="What you bring, what we do, what you get">
            <Workflow />
          </Exhibit>
        </section>

        <section id="tree" className="scroll-mt-20 space-y-4 mt-10">
          <Exhibit n={2} subtitle="Select any box to see what we found" title="One question splits into four branches" so="Three branches are answered. The one on government is partly open, because India's steel targets are still a draft.">
            <TreeDiagram root={issueTree()} />
          </Exhibit>
        </section>

        <section id="hypotheses" className="scroll-mt-20 space-y-4 mt-10">
          <Exhibit n={3} title={`${wrong} of ${hs.length} starting beliefs were wrong or needed refining`} so="If your team holds one of these beliefs, check it against your own plant before you plan around it."
            subtitle="Select a row for the evidence"
            table={{ columns: ["Hypothesis", "Verdict", "Deciding figure", "Evidence"], rows: hs.map((h) => [h.h, h.verdict, `${h.figure} (${h.figureLabel})`, h.evidence]) }}>
            <HypothesisScorecard items={hs} />
          </Exhibit>
        </section>

        <section id="plan" className="scroll-mt-20 mt-10">
        <MoreEvidence label="More evidence: the six-week plan">
        <Exhibit n={4} title="How we would run it with a mill, in six weeks"
          subtitle="Workstreams, activities and milestones (diamonds)"
          table={{ columns: ["Workstream", "Activity", "Start week", "End week", "Milestone"], rows: WORKPLAN.map((r) => [r.stream, r.task, r.start, r.end, r.milestone ?? ""]) }}>
          <Plan rows={WORKPLAN} />
        </Exhibit>
        </MoreEvidence>
        </section>

        <section id="confidence" className="scroll-mt-20 space-y-4 mt-10">
        <Exhibit n={5} title="The total rests on official data; each mill rests on estimates" so="Your own verified numbers would lift the mill inputs from grade D to grade A."
          subtitle={`Main model inputs by confidence grade (${total} counted) and what would upgrade them`}
          table={{ columns: ["Grade", "What it is", "Inputs", "How to upgrade"], rows: Object.entries(grades).map(([g, n]) => [g, GRADE_TXT[g][0], n, GRADE_TXT[g][1]]) }}>
          <div className="flex h-6 w-full overflow-hidden rounded-md border border-line" role="img" aria-label={`Inputs by confidence grade: ${Object.entries(grades).map(([g, n]) => `${g} ${n}`).join(", ")}`}>
            {Object.entries(grades).filter(([, n]) => n > 0).map(([g, n]) => (
              <span key={g} className="h-full border-r-2 border-surface last:border-r-0" style={{ width: `${(n / total) * 100}%`, background: GRADE_C[g] }} />
            ))}
          </div>
          <dl className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5 text-sm">
            {Object.entries(GRADE_TXT).map(([g, [what, how]]) => (
              <div key={g} className="border-t-2 pt-2" style={{ borderColor: GRADE_C[g] }}>
                <dt className="font-medium">{g}: {what} <span className="text-ink-3 font-normal">({grades[g]} inputs)</span></dt>
                <dd className="text-ink-2 mt-1">{how}</dd>
              </div>
            ))}
          </dl>
        </Exhibit>
        </section>
      </div>
      <Toc items={TOC} />
    </div>
    </div>
  );
}
