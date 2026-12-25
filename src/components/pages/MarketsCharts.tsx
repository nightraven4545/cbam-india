"use client";

import { CartesianGrid, LabelList, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AXIS, TIP } from "@/components/consulting/charts";
import { CBAM_EVENTS } from "@/lib/timeline";

export function EtsHistory({ data }: { data: { year: number; price: number }[] }) {
  return (
    <div className="h-64">
      <ResponsiveContainer>
        <LineChart accessibilityLayer aria-label="EU carbon price by year" data={data} margin={{ top: 16, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--line)" />
          <XAxis dataKey="year" tick={AXIS} tickLine={false} />
          <YAxis tick={AXIS} tickFormatter={(v) => `€${v}`} tickLine={false} axisLine={false} domain={[0, 100]} />
          <Tooltip {...TIP} formatter={(v: number) => `€${v}/t`} />
          <ReferenceLine x={2026} stroke="var(--ink)" strokeDasharray="4 3" label={{ value: "CBAM payable", position: "left", fill: "var(--ink)", fontSize: 11 }} />
          <Line dataKey="price" stroke="var(--s1)" strokeWidth={2} dot={{ r: 4, fill: "var(--s1)" }} isAnimationActive={false}>
            <LabelList dataKey="price" position="top" formatter={(v: number) => `€${Math.round(v)}`} style={{ fill: "var(--ink-2)", fontSize: 11 }} />
          </Line>
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

const EVENTS = CBAM_EVENTS;
export function CbamTimeline() {
  return (
    <ol className="relative ml-2 border-l border-line">
      {EVENTS.map((e, i) => (
        <li key={i} className="relative pl-5 pb-3 last:pb-0">
          <span className={`absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full ${e.law ? "bg-s1" : "bg-surface border-2 border-s2"}`} aria-hidden />
          <div className="flex flex-wrap items-baseline gap-x-3">
            <span className="w-16 shrink-0 text-sm font-medium tabular-nums">{e.when}</span>
            <span className="text-sm text-ink-2 flex-1 min-w-[12rem]">{e.t}</span>
            <span className={`text-[11px] rounded-md border px-1.5 ${e.law ? "border-s1 text-s1i" : "border-s2 text-s2i"}`}>{e.law ? "Law" : "Proposal"}</span>
          </div>
        </li>
      ))}
    </ol>
  );
}
