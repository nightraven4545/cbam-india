import type { Metadata } from "next";
import { PageHeader } from "@/components/consulting/core";
import { Exhibit, MoreEvidence } from "@/components/consulting/Exhibit";
import MiniWaterfall from "@/components/pages/MiniWaterfall";
import { Prioritisation } from "@/components/pages/RoadmapCharts";
import { RISKS, facts, initiatives, type Initiative } from "@/lib/storyline";
import { CCTS_DRAFT } from "@/lib/policy";
import { PRICE_BASIS } from "@/lib/cbam";
import { LawBadge, Rag } from "@/components/visual/indicators";
import { HarveyTable } from "@/components/consulting/exhibits";
import { leverAssessment } from "@/lib/exhibits";
import { DEFAULT_SCENARIO } from "@/lib/model";
import { Toc } from "@/components/consulting/ApproachParts";
import { First90, HORIZON, InitiativeCard, KpiCards, OWNER, OwnerLegend, PlanOnAPage, RoadmapGantt, type KpiDef, type PlanMove } from "@/components/pages/RoadmapParts";
import { ChevronDown, Euro, Flame, Handshake, Landmark, Route, ShieldCheck, Users, Zap } from "lucide-react";

const TOC = [
  { id: "page", label: "The plan on a page" }, { id: "first90", label: "First 90 days" }, { id: "value", label: "Value per tonne" }, { id: "priorities", label: "Priorities" },
  { id: "timeline", label: "Timeline 2026–34" }, { id: "risks", label: "Risks" },
];

export const metadata: Metadata = { title: "Roadmap", description: "What verified data and plant work save per tonne, twelve moves with owners and dates, and the six risks to the plan." };

const OWNERS: Initiative["owner"][] = ["Company", "Government", "MSME clusters"];
const HORIZONS: Initiative["horizon"][] = ["Now", "2026–29", "2030+"];
const TONE = Object.fromEntries(Object.entries(OWNER).map(([k, v]) => [k, v.tone])) as Record<Initiative["owner"], "s1" | "s2" | "s3">;

const SHORT: Record<string, string> = { i1: "Verify", i2: "Hedge", i8: "Verifiers", i10: "MSME data" }; // names on the dots that matter most

export default function Roadmap() {
  const f = facts();
  const { eur, m, pct } = f.fmt;
  const ins = initiatives();
  const num = new Map(ins.map((x, i) => [x.id, i + 1]));
  const quickIds = ins.filter((x) => x.ease >= 3 && x.impact >= 4);
  const points = ins.map((x) => ({ name: `${num.get(x.id)}. ${x.name}`, label: quickIds.includes(x) ? `${num.get(x.id)} ${SHORT[x.id] ?? ""}` : String(num.get(x.id)), x: x.ease, y: x.impact, z: 1, tone: TONE[x.owner] }));
  const jsw = f.jsw.p;
  const assess = leverAssessment(jsw, DEFAULT_SCENARIO, { dedicatedEU: false, cctsPrice: 0, greenPremium: 0, discount: 0.1 });
  const allRound = assess.filter((a) => Math.min(...a.scores) >= 2).map((a) => a.l.name.split(" (")[0]);
  const list = (a: (number | string)[]) => `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`;
  const quick = list(quickIds.map((x) => num.get(x.id)!));
  const priced = ins.filter((x) => x.perT !== undefined);
  const y30 = f.flat.find((r) => r.year === 2030)!;
  const nums = (...ids: string[]) => list(ids.map((id) => num.get(id)!));
  const plan: PlanMove[] = [
    { I: ShieldCheck, verb: "Verify", what: "Replace the EU's default value with your own checked plant data.", value: `${eur(f.vas.onDefaults - f.vas.verified)}/t`, unit: `off the average cost, ${pct(f.verifyShare)} of it`, owner: "Plant head and finance", by: "30 September 2027", moves: nums("i1", "i8", "i10") },
    { I: Flame, verb: "Cut", what: "Efficiency first, then more scrap and biochar. Keep hydrogen as an option.", value: `${eur(f.vas.verified - f.vas.residual)}/t`, unit: "more, before the cost of the projects", owner: "Operations", by: "2028, before the 2030 step", moves: nums("i3", "i4", "i6") },
    { I: Handshake, verb: "Hedge", what: "Tie the CBAM share in each EU contract to the certificate price.", value: "Weekly", unit: "is how often the price moves from 2027. We do not put a euro value on this move", owner: "Sales and treasury", by: "Your next EU contract round", moves: nums("i2", "i5") },
  ];
  const kpis: KpiDef[] = [
    { I: ShieldCheck, kpi: "EU tonnes with verified CBAM data", why: "Removes the default-value charge", steps: ["None public", "100%", "100%"] },
    { I: Flame, kpi: "Direct intensity at EU-supplying plants", why: "Drives the certificates owed", steps: ["1.9–2.7 t", "−0.2 t", "−0.45 t"] },
    { I: Handshake, kpi: "Exporter share of CBAM cost", why: "Contract terms decide who pays", steps: ["Unknown", "Written in", "Indexed"] },
    { I: Euro, kpi: "CBAM per tonne of coil", why: "Verified path, our price path", steps: [eur(f.verifiedPerT), eur(f.flat[1].efficient), eur(y30.after)] },
    { I: Landmark, kpi: "Steel plants with a creditable carbon price", why: "Needed for any EU credit", steps: ["0", "Targets final", `${CCTS_DRAFT.units}`], law: "proposed" },
    { I: Users, kpi: "MSME EU shipments with supplier data", why: "Readiness for fasteners, tubes and castings", steps: ["Low", "50%", "90%"] },
  ];

  return (
    <div>
      <PageHeader step="answer" photo="furnace" title="Verify first, cut second, hedge third"
        lede={`On one tonne of coil, verified data and plant work cut the average 2026–34 cost from ${eur(f.vas.onDefaults)} to ${eur(f.vas.residual)}. Hedging protects what is left.`} />

      <div className="xl:grid xl:grid-cols-[1fr_200px] xl:gap-10">
        <div className="grid gap-8 min-w-0">
          <section id="page" aria-labelledby="page-h" className="grid gap-4 scroll-mt-20">
            <h2 id="page-h" className="font-cond text-[1.7rem] font-semibold leading-tight">The plan on a page</h2>
            <PlanOnAPage items={plan} />
          </section>

          <section id="first90" aria-labelledby="first90-h" className="scroll-mt-20 rounded-xl border border-line bg-surface p-4 sm:p-6">
            <h2 id="first90-h" className="font-cond text-xl font-semibold leading-tight sm:text-2xl">Your first 90 days</h2>
            <p className="mt-1 mb-5 text-sm text-ink-2">The {quickIds.length} moves that are worth the most and easy enough to start this quarter</p>
            <First90 items={quickIds} num={num} />
          </section>

          <section id="value" className="grid gap-4 scroll-mt-20">
            <Exhibit n={1} title="Verified data is worth more than every plant project together" so={`It removes ${eur(f.vas.onDefaults - f.vas.verified)} a tonne before you touch a furnace. Plant work takes off another ${eur(f.vas.verified - f.vas.residual)}.`}
              subtitle="CBAM on one tonne of hot-rolled coil, 2026–34 average, five largest mills. Grey is cost, green is saving"
              source={`Price: ${PRICE_BASIS}. Efficiency −0.2 t from 2027; scrap and biochar −0.25 t from 2028. Savings are before the cost of the projects. Per tonne only: ${pct(f.india.unmeasured)} of India's bill comes from products with no published measured emissions.`}
              table={{ columns: ["Step", "€ per tonne"], rows: f.vas.steps.map((s) => [s.label, Math.round(s.value)]) }}>
              <MiniWaterfall steps={f.vas.steps} height={380} />
            </Exhibit>
            <MoreEvidence label="Why we left out sending the cleanest plant's steel to Europe">
            <div className="rounded-xl border border-dashed border-s2 bg-surface p-4 sm:p-5 text-sm">
              <p className="flex flex-wrap items-center gap-2 font-semibold"><Route aria-hidden size={16} className="text-s2i" />Left out: sending the cleanest plant&apos;s steel to Europe <LawBadge status="agreed" /></p>
              <p className="text-ink-2 mt-1.5 max-w-[85ch]">{`In October this was our second priority. We now show it as conditional, worth at most ${m(f.routing)} over nine years on estimated volumes. The CBAM amendment agreed in December 2026 calls it harmful resource shuffling, and it could cost an exporter the right to use verified data. Inside one site it was never allowed: a plant like Hazira must report one average across all its routes for the same product (Reg. (EU) 2025/2547, Art. 4(6)). Moving orders between separate sites is legal today, and at risk once the amendment takes effect, probably from 2027.`}</p>
            </div>
            </MoreEvidence>
          </section>

          <section id="priorities" className="grid gap-4 scroll-mt-20">
            <Exhibit n={2} title={`${["Zero","One","Two","Three","Four","Five","Six"][quickIds.length]} moves are both valuable and easy to start`} so={`Start with moves ${quick}. The top right of the chart is where your first quarter goes.`}
              subtitle="Each move's value over 2026–34 against how easy it is to start, both scored 1 to 5; colour shows the owner"
              source={`Scores are analyst judgement (grade D). The model prices only moves ${list(priced.map((x) => num.get(x.id)!))}, in € per tonne; the table lists them. October's euro values for the other moves were estimates typed by hand, so we removed them.`}
              table={{ columns: ["#", "Move", "Owner", "Horizon", "Value 1–5", "Ease 1–5", "Modelled €/t"], rows: ins.map((x) => [num.get(x.id)!, x.name, x.owner, x.horizon, x.impact, x.ease, x.perT === undefined ? "not modelled" : Math.round(x.perT)]) }}>
              <div>
                <Prioritisation points={points} />
                <div className="mt-2"><OwnerLegend /></div>
                <details className="fold group mt-4 text-sm">
                  <summary className="inline-flex items-center gap-1 font-medium text-s1i hover:underline">Names of all twelve moves<ChevronDown aria-hidden size={14} className="transition-transform group-open:rotate-180" /></summary>
                <ol className="mt-3 grid gap-x-8 gap-y-1.5 md:grid-cols-2">
                  {ins.map((x) => { const { I } = OWNER[x.owner]; return (
                    <li key={x.id} className="flex items-start gap-2">
                      <span className="w-5 shrink-0 text-right font-semibold tabular-nums" style={{ color: `var(--${TONE[x.owner]}i)` }}>{num.get(x.id)}</span>
                      <I aria-label={x.owner} role="img" size={14} className="mt-0.5 shrink-0" style={{ color: `var(--${TONE[x.owner]}i)` }} />
                      <span className="text-ink-2">{x.name}{quickIds.includes(x) && <Zap aria-label="quick win" role="img" size={13} className="inline ml-1 -mt-0.5 text-s2i" />}</span>
                    </li>
                  ); })}
                </ol>
                </details>
              </div>
            </Exhibit>
          </section>

          <section id="levers" className="grid gap-4 scroll-mt-20">
            <MoreEvidence label="More evidence: plant levers scored on five tests">
            <Exhibit n={3} title={allRound.length === 1 ? `${allRound[0]} is the only lever that scores well on every test` : `${allRound.length} levers score well on every test`} so="The routes that cut the most carbon are still costly and immature. Keep them as options, not commitments."
              subtitle={`Steel decarbonisation levers scored 0–4 on five criteria, ${jsw.name} as the reference producer, base scenario`}
              source="Gas DRI, carbon capture and hydrogen replace each other on a tonne, so read them as alternatives. Steel scrap carries no emissions of its own in the agreed CBAM text (Council doc. 16912/26, Annex III); aluminium scrap from before use would from 2028. Scores derived from the model: CBAM relevance from the direct cut; cost from MAC against the 2030 certificate price; payback from 10%-discounted cash flows; maturity from TRL (IEA); capex per tonne of capacity. Lever data grade D (IEA, MoS, TERI)."
              table={{ columns: ["Lever", "CBAM relevance", "Cost vs certificate", "Payback", "Maturity", "Capex-light"], rows: assess.map((a) => [a.l.name, ...a.scores]) }}>
              <HarveyTable rows={assess.map((a) => ({ id: a.l.id, name: a.l.name, scores: a.scores }))} />
            </Exhibit>
            </MoreEvidence>
          </section>

          <section id="timeline" className="grid gap-4 scroll-mt-20">
            <Exhibit n={4} title="Most of the work falls in 2026 to 2028" so={`Finish moves ${list(ins.filter((x) => x.end <= 2027).map((x) => num.get(x.id)!))} by the end of 2027, before the default mark-up reaches 30% in January 2028.`}
              subtitle="Proposed timing of the twelve initiatives against EU regulatory milestones, 2026–34"
              source="Timing and milestones are our proposal for discussion. Rules and dates are on the What changed page."
              table={{ columns: ["#", "Initiative", "Owner", "Start", "End", "Milestone"], rows: ins.map((x) => [num.get(x.id)!, x.name, x.owner, x.start, x.end, x.milestone ? `${x.milestone.year}: ${x.milestone.label}` : ""]) }}>
              <RoadmapGantt items={ins} num={num} />
            </Exhibit>
          </section>

          <section id="plan" className="grid gap-4 scroll-mt-20">
            <MoreEvidence label="More evidence: all twelve moves by owner">
            <Exhibit n={5} title="All twelve moves, by owner and start date"
              subtitle="Initiatives by owner and horizon, with the first 90 days of work and the next milestone"
              table={{ columns: ["#", "Initiative", "Owner", "Horizon", "First 90 days", "KPI"], rows: ins.map((x) => [num.get(x.id)!, x.name, x.owner, x.horizon, x.first90, x.kpi]) }}>
              <div tabIndex={0} role="region" aria-label="Roadmap swimlanes" className="overflow-x-auto">
                <div className="min-w-[760px] grid grid-cols-[150px_repeat(3,1fr)] gap-px rounded-lg border border-line bg-line overflow-hidden text-sm">
                  <div className="bg-sunken p-3" />
                  {HORIZONS.map((h) => { const { I, hint } = HORIZON[h]; return <div key={h} className="bg-sunken p-3"><p className="font-semibold inline-flex items-center gap-1.5"><I aria-hidden size={15} className="text-ink-2" />{h}</p><p className="text-xs text-ink-3">{hint}</p></div>; })}
                  {OWNERS.map((o) => { const { I } = OWNER[o]; return (
                    <div key={o} className="contents">
                      <div className="bg-surface p-3 font-semibold border-l-4 flex items-start gap-1.5" style={{ borderLeftColor: `var(--${TONE[o]})`, color: `var(--${TONE[o]}i)` }}><I aria-hidden size={16} className="mt-0.5 shrink-0" />{o}</div>
                      {HORIZONS.map((h) => (
                        <div key={h} className="bg-surface p-2 space-y-2">
                          {ins.filter((x) => x.owner === o && x.horizon === h).map((x) => (
                            <InitiativeCard key={x.id} x={x} n={num.get(x.id)!} />
                          ))}
                        </div>
                      ))}
                    </div>
                  ); })}
                </div>
              </div>
            </Exhibit>
            </MoreEvidence>
          </section>

          <section id="kpis" className="grid gap-4 scroll-mt-20">
            <MoreEvidence label="More evidence: six KPIs for the steering committee">
            <Exhibit n={6} title="Six numbers that show whether the plan is working"
              subtitle="Tracked quarterly; targets are proposals for discussion"
              table={{ columns: ["KPI", "Why it matters", "Baseline", "2027", "2030"], rows: kpis.map((k) => [k.kpi, k.why, ...k.steps]) }}>
              <KpiCards items={kpis} />
            </Exhibit>
            </MoreEvidence>
          </section>

          <section id="risks" className="grid gap-4 scroll-mt-20">
            <Exhibit n={7} title="Six things that could break the plan" so="The first risk matters most: it could undo verification, the move worth the most."
              subtitle="What could happen, what it would hit, and what to do about it"
              source="Council doc. 16912/26 (Art. 6c); Commission state-of-play on CBAM accreditation, 18 December 2026; cbamguide.com verifier tracker; Reg. (EU) 2025/2620 recital 10; Reg. (EU) 2026/1384 Arts. 3 and 8; AlCircle, 20 December 2026 (EEPC India); Van Bael & Bellis, 23 November 2026 (court cases). Ratings are ours."
              table={{ columns: ["Risk", "Level", "Why", "What it hits", "What to do"], rows: RISKS.map((r) => [r.risk, r.level === "red" ? "High" : r.level === "amber" ? "Medium" : "Low", r.why, r.hits, r.act]) }}>
              <ol className="divide-y divide-line">
                {RISKS.map((r) => (
                  <li key={r.risk} className="grid gap-x-6 gap-y-2 py-4 first:pt-0 last:pb-0 md:grid-cols-2">
                    <div>
                      <p className="flex flex-wrap items-center gap-x-3 gap-y-1"><span className="font-semibold">{r.risk}</span><Rag level={r.level} /></p>
                      <details className="fold group mt-1 text-sm text-ink-2"><summary className="inline-flex items-center gap-1 font-medium hover:text-ink">Why<ChevronDown aria-hidden size={13} className="transition-transform group-open:rotate-180" /></summary><p className="mt-1">{r.why}</p><p className="mt-1"><span className="text-ink-3">What it hits: </span>{r.hits}</p></details>
                    </div>
                    <dl className="text-sm space-y-1.5">
                      <div><dt className="text-xs text-ink-3">What to do</dt><dd>{r.act}</dd></div>
                    </dl>
                  </li>
                ))}
              </ol>
            </Exhibit>
          </section>
        </div>
        <Toc items={TOC} />
      </div>
    </div>
  );
}
