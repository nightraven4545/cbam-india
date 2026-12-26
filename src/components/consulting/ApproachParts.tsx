"use client";

import { useEffect, useState } from "react";
import { ArrowRight, ChevronDown, MessageCircleQuestion } from "lucide-react";
import type { Hypothesis } from "@/lib/storyline";
import { AnsweredIcon, RejectedIcon, RefinedIcon, DataIcon, EngineIcon, SynthesisIcon, RoadmapIcon, TakeawayIcon } from "@/components/visual/icons";

const VERDICT = {
  confirmed: { I: AnsweredIcon, t: "Confirmed", c: "text-s3i" },
  rejected: { I: RejectedIcon, t: "Rejected", c: "text-s2i" },
  refined: { I: RefinedIcon, t: "Refined", c: "text-s1i" },
} as const;

export function HypothesisScorecard({ items }: { items: Hypothesis[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <ol className="divide-y divide-line rounded-lg border border-line">
      {items.map((h, i) => {
        const { I, t, c } = VERDICT[h.verdict];
        const isOpen = open === i;
        return (
          <li key={h.h}>
            <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : i)}
              className="w-full grid grid-cols-[28px_1fr] sm:grid-cols-[28px_1fr_120px_200px_20px] items-center gap-3 px-3 py-3 text-left hover:bg-sunken">
              <I aria-hidden size={20} className={c} />
              <span className="font-medium leading-snug">{h.h}</span>
              <span className={`hidden sm:inline text-sm font-medium ${c}`}>{t}</span>
              <span className="col-start-2 sm:col-start-auto">
                <span className="block font-cond text-xl font-semibold leading-none">{h.figure}</span>
                <span className="block text-[11px] text-ink-3 mt-1">{h.figureLabel}</span>
              </span>
              <ChevronDown aria-hidden size={16} className={`hidden sm:block text-ink-3 transition-transform ${isOpen ? "rotate-180" : ""}`} />
            </button>
            {isOpen && <p className="px-3 pb-3 sm:pl-[52px] text-sm text-ink-2"><span className={`sm:hidden font-medium ${c}`}>{t}. </span>{h.evidence}</p>}
          </li>
        );
      })}
    </ol>
  );
}

// The engagement in five steps: what the mill brings, what we do, what the mill receives. Every deliverable links to the real one.
const FLOW = [
  { I: MessageCircleQuestion, t: "Frame", give: "The question, and one person who decides", work: "Split it into four branches", get: "Issue tree", href: "#tree" },
  { I: DataIcon, t: "Gather", give: "Plant emissions, EU shipments, contracts", work: "Grade every input from A to E", get: "Graded sources", href: "/sources" },
  { I: EngineIcon, t: "Model", give: "An hour with finance to check the inputs", work: "Run the legal formula on every product", get: "Excel model", href: "/cbam-india-model.xlsx" },
  { I: SynthesisIcon, t: "Test", give: "What your team believes today", work: "Test each belief against a number", get: "Eight verdicts", href: "#hypotheses" },
  { I: RoadmapIcon, t: "Decide", give: "A steering committee", work: "Rank the moves by value and ease", get: "Roadmap with owners", href: "/roadmap" },
];
export function Workflow() {
  return (
    <ol className="grid gap-y-6 lg:grid-cols-5">
      {FLOW.map((s, i) => (
        <li key={s.t} className="relative grid grid-cols-[3rem_1fr] gap-x-4 lg:block lg:pr-5">
          {i < FLOW.length - 1 && <span aria-hidden className="absolute left-6 top-12 h-[calc(100%-1.5rem)] w-0.5 bg-line lg:left-12 lg:top-6 lg:h-0.5 lg:w-[calc(100%-3rem)]" />}
          <span className="relative grid h-12 w-12 place-items-center rounded-full bg-masthead text-on-dark"><s.I aria-hidden size={22} /></span>
          <div>
            <h3 className="font-cond text-xl font-semibold lg:mt-3">{i + 1}. {s.t}</h3>
            <dl className="mt-2 grid gap-2 text-sm">
              <div><dt className="text-xs text-ink-3">You bring</dt><dd>{s.give}</dd></div>
              <div><dt className="text-xs text-ink-3">We do</dt><dd>{s.work}</dd></div>
              <div><dt className="text-xs text-ink-3">You get</dt><dd><a href={s.href} className="inline-flex items-center gap-1 font-semibold text-s1i underline underline-offset-2">{s.get}<ArrowRight aria-hidden size={14} /></a></dd></div>
            </dl>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function Takeaway({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex gap-2 rounded-lg border border-line bg-surface px-4 py-3 text-[15px]">
      <TakeawayIcon aria-hidden size={18} className="mt-0.5 shrink-0 text-s1i" /><span><span className="font-semibold">Takeaway: </span>{children}</span>
    </p>
  );
}

// Sticky in-page contents with scroll-spy.
export function Toc({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    const obs = new IntersectionObserver((es) => { const v = es.filter((e) => e.isIntersecting); if (v[0]) setActive(v[0].target.id); }, { rootMargin: "-20% 0px -70% 0px" });
    items.forEach((i) => { const el = document.getElementById(i.id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, [items]);
  return (
    <nav aria-label="On this page" className="hidden xl:block sticky top-20 self-start text-sm">
      <p className="text-ink-3 text-xs mb-2">On this page</p>
      <ol className="space-y-1.5 border-l border-line">
        {items.map((i) => (
          <li key={i.id}><a href={`#${i.id}`} aria-current={active === i.id ? "location" : undefined}
            className={`block -ml-px border-l-2 pl-3 ${active === i.id ? "border-ink text-ink font-medium" : "border-transparent text-ink-3 hover:text-ink"}`}>{i.label}</a></li>
        ))}
      </ol>
    </nav>
  );
}
