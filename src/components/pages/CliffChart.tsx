"use client";

import { useState } from "react";
import { Area, AreaChart, CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AXIS, TIP } from "@/components/consulting/charts";

export interface BillRow { year: number; groups: Record<string, number>; total: number }
export interface FlatRow { year: number; defaults: number; verified: number }
const legendText = (v: string) => <span style={{ color: "var(--ink-2)" }}>{v}</span>;
const eurM = (v: number) => `€${Math.round(v).toLocaleString("en-IN")}m`;

// The headline bill by product group, and the same story on one tonne of hot-rolled coil.
export default function CliffChart({ bill, flat, start = "total" }: { bill: BillRow[]; flat: FlatRow[]; start?: "total" | "tonne" }) {
  const [mode, setMode] = useState(start);
  const names = Object.keys(bill[0].groups);
  const data = bill.map((r) => ({ year: r.year, total: r.total / 1e6, ...Object.fromEntries(names.map((n) => [n, r.groups[n] / 1e6])) }));
  return (
    <div>
      <div className="inline-flex flex-wrap rounded-md border border-line p-0.5 text-sm mb-3" role="group" aria-label="What to show">
        {([["total", "Total bill, all products"], ["tonne", "One tonne of coil"]] as const).map(([k, t]) => (
          <button key={k} type="button" aria-pressed={mode === k} onClick={() => setMode(k)}
            className={`rounded-[5px] px-3 py-1 ${mode === k ? "bg-ink text-bg" : "text-ink-2 hover:text-ink"}`}>{t}</button>
        ))}
      </div>
      <div className="h-[360px] sm:h-[400px]">
        <ResponsiveContainer>
          {mode === "total" ? (
            <AreaChart accessibilityLayer aria-label="Yearly CBAM bill on Indian steel by product group, on default values" data={data} margin={{ top: 12, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--line)" />
              <XAxis dataKey="year" tick={AXIS} tickLine={false} />
              <YAxis tick={AXIS} tickFormatter={eurM} tickLine={false} axisLine={false} width={64} />
              <Tooltip {...TIP} labelFormatter={(y, p) => `${y} · total ${eurM(Number(p?.[0]?.payload?.total ?? 0))}`} formatter={(v: number, n: string) => [eurM(v), n]} />
              {names.map((n, i) => <Area key={n} type="linear" dataKey={n} stackId="1" stroke="var(--surface)" strokeWidth={1.5} fill={`var(--c${i + 1})`} fillOpacity={1} isAnimationActive={false} />)}
              <ReferenceLine x={2029} stroke="var(--ink)" strokeDasharray="4 3" label={{ value: "Last market price", position: "insideTopRight", fill: "var(--ink)", fontSize: 12 }} />
            </AreaChart>
          ) : (
            <LineChart accessibilityLayer aria-label="CBAM cost of one tonne of Indian hot-rolled coil, default values against verified data" data={flat} margin={{ top: 12, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--line)" />
              <XAxis dataKey="year" tick={AXIS} tickLine={false} />
              <YAxis tick={AXIS} tickFormatter={(v) => `€${v}`} tickLine={false} axisLine={false} width={48} />
              <Tooltip {...TIP} formatter={(v: number, n: string) => [`€${Math.round(v)}/t`, n]} />
              <Legend wrapperStyle={{ fontSize: 12 }} formatter={legendText} />
              <ReferenceLine x={2030} stroke="var(--ink)" strokeDasharray="4 3" label={{ value: "Free allocation drops", position: "insideTopRight", fill: "var(--ink)", fontSize: 12 }} />
              <Line dataKey="defaults" name="On default values" stroke="var(--s2)" strokeWidth={2} dot={{ r: 4 }} isAnimationActive={false} />
              <Line dataKey="verified" name="Verified data, average of five mills" stroke="var(--s1)" strokeWidth={2} dot={{ r: 4 }} isAnimationActive={false} />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
      {mode === "total" && (
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-2 mt-2" aria-label="Legend, bottom to top">
          {names.map((n, i) => <li key={n} className="inline-flex items-center gap-1.5"><span aria-hidden className="inline-block h-2.5 w-3.5 rounded-sm" style={{ background: `var(--c${i + 1})` }} />{n}</li>)}
        </ul>
      )}
    </div>
  );
}
