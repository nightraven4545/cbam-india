"use client";

import type { LucideIcon } from "lucide-react";
import {
  Bar, BarChart, CartesianGrid, Cell, LabelList, ReferenceArea, ReferenceLine, ResponsiveContainer, Sankey, Scatter, ScatterChart,
  Tooltip, Treemap, XAxis, YAxis, ZAxis, Layer, Rectangle,
} from "recharts";

export const AXIS = { stroke: "var(--ink-3)", fontSize: 12 };
export const TIP = {
  contentStyle: { background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 8, color: "var(--ink)", fontSize: 12 },
  labelStyle: { color: "var(--ink)", fontWeight: 500 },
  itemStyle: { color: "var(--ink-2)" },
  cursor: { fill: "var(--sunken)" },
};
const fmtM = (n: number) => `${n < 0 ? "−" : ""}€${Math.abs(Math.round(n)).toLocaleString("en-IN")}m`;

// Waterfall: first and last steps are totals, the rest are signed deltas. Direct labels on every bar.
export interface WStep { label: string; value: number; total?: boolean }
export function Waterfall({ steps, height = 320, fmt = fmtM, icons }: { steps: WStep[]; height?: number; fmt?: (n: number) => string; icons?: Record<string, LucideIcon> }) {
  let run = 0;
  const data = steps.map((s) => {
    if (s.total) { run = s.value; return { ...s, range: [Math.min(0, s.value), Math.max(0, s.value)], kind: "total" }; }
    const from = run; run += s.value;
    return { ...s, range: [Math.min(from, run), Math.max(from, run)], kind: s.value < 0 ? "down" : "up" };
  });
  const color = (k: string) => (k === "total" ? "var(--neutral)" : k === "down" ? "var(--s3)" : "var(--s2)");
  const signed = (s: WStep) => (!s.total && s.value > 0 ? "+" : "") + fmt(s.value);
  return (
    <div tabIndex={0} className="overflow-x-auto">
    <div style={{ height }} className="min-w-[640px]">
      <ResponsiveContainer>
        <BarChart accessibilityLayer aria-label="Waterfall chart" data={data} margin={{ top: 24, left: 4, right: 8, bottom: 4 }}>
          <CartesianGrid vertical={false} stroke="var(--line)" />
          <XAxis dataKey="label" tick={icons ? <IconTick icons={icons} /> : { ...AXIS, fontSize: 11 }} interval={0} height={icons ? 72 : 56} tickLine={false} />
          <YAxis tick={AXIS} tickFormatter={(v) => fmt(v)} tickLine={false} axisLine={false} width={72} />
          <ReferenceLine y={0} stroke="var(--ink-3)" />
          <Tooltip {...TIP} formatter={(_v, _n, p) => signed(p.payload as WStep)} />
          <Bar dataKey="range" radius={4} isAnimationActive={false}>
            {data.map((d) => <Cell key={d.label} fill={color(d.kind)} />)}
            <LabelList dataKey={(s) => signed(s as WStep)} position="top" style={{ fill: "var(--ink-2)", fontSize: 11 }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
    </div>
  );
}

// 2×2 matrix: bubble scatter with labelled quadrants and direct point labels.
export interface MPoint { name: string; x: number; y: number; z: number; tone?: "s1" | "s2" | "s3" | "neutral"; label?: string }
export function Matrix2x2({ points, xLabel, yLabel, xMid, yMid, quadrants, xFmt = String, yFmt = String, height = 380, zRange = [80, 900], labelKey = "name" }: {
  points: MPoint[]; xLabel: string; yLabel: string; xMid: number; yMid: number;
  quadrants: [string, string, string, string]; // top-left, top-right, bottom-left, bottom-right
  xFmt?: (n: number) => string; yFmt?: (n: number) => string; height?: number; zRange?: [number, number]; labelKey?: "name" | "label";
}) {
  const xs = points.map((p) => p.x), ys = points.map((p) => p.y);
  const pad = (a: number[], f = 0.15) => { const lo = Math.min(...a), hi = Math.max(...a); const d = (hi - lo || 1) * f; return [lo - d, hi + d] as [number, number]; };
  const [x0, x1] = pad([...xs, xMid]), [y0, y1] = pad([...ys, yMid]);
  const q = { fill: "var(--ink-3)", fontSize: 12 };
  return (
    <div style={{ height }}>
      <ResponsiveContainer>
        <ScatterChart margin={{ top: 16, right: 24, bottom: 28, left: 8 }}>
          <CartesianGrid stroke="var(--line)" />
          <ReferenceArea x1={x0} x2={xMid} y1={yMid} y2={y1} fill="var(--sunken)" fillOpacity={0.5} label={{ value: quadrants[0], position: "insideTopLeft", ...q }} />
          <ReferenceArea x1={xMid} x2={x1} y1={yMid} y2={y1} fill="transparent" label={{ value: quadrants[1], position: "insideTopRight", ...q }} />
          <ReferenceArea x1={x0} x2={xMid} y1={y0} y2={yMid} fill="transparent" label={{ value: quadrants[2], position: "insideBottomLeft", ...q }} />
          <ReferenceArea x1={xMid} x2={x1} y1={y0} y2={yMid} fill="var(--sunken)" fillOpacity={0.5} label={{ value: quadrants[3], position: "insideBottomRight", ...q }} />
          <XAxis type="number" dataKey="x" domain={[x0, x1]} tick={AXIS} tickFormatter={xFmt} tickLine={false}
            label={{ value: xLabel, position: "bottom", offset: 8, fill: "var(--ink-2)", fontSize: 12 }} />
          <YAxis type="number" dataKey="y" domain={[y0, y1]} tick={AXIS} tickFormatter={yFmt} tickLine={false} axisLine={false}
            label={{ value: yLabel, angle: -90, position: "insideLeft", fill: "var(--ink-2)", fontSize: 12, dy: 60 }} />
          <ZAxis type="number" dataKey="z" range={zRange} />
          <ReferenceLine x={xMid} stroke="var(--ink-3)" strokeDasharray="4 4" />
          <ReferenceLine y={yMid} stroke="var(--ink-3)" strokeDasharray="4 4" />
          <Tooltip {...TIP} cursor={{ strokeDasharray: "3 3" }}
            content={({ payload }) => {
              const p = payload?.[0]?.payload as MPoint | undefined;
              return p ? <div style={TIP.contentStyle} className="px-3 py-2"><p className="font-medium">{p.name}</p><p className="text-ink-2">{xLabel}: {xFmt(p.x)}</p><p className="text-ink-2">{yLabel}: {yFmt(p.y)}</p></div> : null;
            }} />
          <Scatter data={points} isAnimationActive={false}
            shape={(sp: { cx?: number; cy?: number; size?: number; payload?: MPoint }) => (
              <><title>{sp.payload?.name}</title>
                <circle cx={sp.cx} cy={sp.cy} r={Math.sqrt((sp.size ?? 64) / Math.PI)} fill={`var(--${sp.payload?.tone ?? "s1"})`} fillOpacity={0.85} stroke="var(--surface)" strokeWidth={2} /></>
            )}>
            <LabelList dataKey={labelKey} content={(lp) => {
              const { x, y, value } = lp as { x: number; y: number; value: string };
              return <text x={Number(x) + 14} y={Number(y)} dy={4} fontSize={12} fontWeight={500} fill="var(--ink)">{value}</text>;
            }} />
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}

// Sankey with coloured nodes and outside labels.
export interface SNode { name: string; color?: string }
export function SankeyChart({ nodes, links, height = 380, fmt = (v: number) => v.toLocaleString("en-IN") }: {
  nodes: SNode[]; links: { source: number; target: number; value: number }[]; height?: number; fmt?: (v: number) => string;
}) {
  const NodeShape = (props: { x: number; y: number; width: number; height: number; index: number; payload: SNode & { value: number; depth: number } }) => {
    const { x, y, width, height: h, payload } = props;
    const left = payload.depth === 0;
    return (
      <Layer>
        <Rectangle x={x} y={y} width={width} height={h} fill={payload.color ?? "var(--ink-2)"} radius={2} />
        <text x={left ? x - 8 : x + width + 8} y={y + h / 2} textAnchor={left ? "end" : "start"} dominantBaseline="middle" fontSize={12} fill="var(--ink)">
          {payload.name}
          <tspan fill="var(--ink-3)"> {fmt(payload.value)}</tspan>
        </text>
      </Layer>
    );
  };
  // Source nodes are labelled on the left: size the margin to the longest "name value" so it is never clipped.
  const targets = new Set(links.map((l) => l.target));
  const srcLen = Math.max(0, ...nodes.map((n, i) => (targets.has(i) ? 0 : `${n.name} ${fmt(links.filter((l) => l.source === i).reduce((a, l) => a + l.value, 0))}`.length)));
  const left = Math.max(40, Math.round(srcLen * 6.6) + 16);
  return (
    <div tabIndex={0} className="overflow-x-auto">
    <div style={{ height }} className="min-w-[680px]">
      <ResponsiveContainer>
        <Sankey data={{ nodes, links }} nodePadding={18} nodeWidth={12} margin={{ left, right: 190, top: 8, bottom: 8 }}
          link={{ stroke: "var(--s1)", strokeOpacity: 0.22 }} node={NodeShape as never} iterations={64}>
          <Tooltip {...TIP} formatter={(v: number) => fmt(v)} />
        </Sankey>
      </ResponsiveContainer>
    </div>
    </div>
  );
}

// Treemap with category colouring and in-cell labels where they fit.
export interface TItem { name: string; size: number; color: string; sub?: string }
export function TreemapChart({ items, height = 360, fmt = (v: number) => String(v) }: { items: TItem[]; height?: number; fmt?: (v: number) => string }) {
  const fit = (s: string, w: number) => (s.length * 6.8 > w - 14 ? `${s.slice(0, Math.floor((w - 14) / 6.8) - 1).trimEnd()}…` : s);
  const Cellx = (p: { x: number; y: number; width: number; height: number; name: string; size: number; color: string; sub?: string }) => (
    <g>
      <rect x={p.x} y={p.y} width={p.width} height={p.height} fill={p.color} stroke="var(--surface)" strokeWidth={2} rx={3} />
      {p.width > 70 && p.height > 34 && (
        <text x={p.x + 8} y={p.y + 18} fontSize={12} fill="#fff" fontWeight={500}>{fit(p.name, p.width)}</text>
      )}
      {p.width > 70 && p.height > 52 && (
        <text x={p.x + 8} y={p.y + 34} fontSize={11} fill="#fff" fillOpacity={0.85}>{fit(`${fmt(p.size)}${p.sub ? ` · ${p.sub}` : ""}`, p.width)}</text>
      )}
    </g>
  );
  return (
    <div style={{ height }}>
      <ResponsiveContainer>
        <Treemap data={items} dataKey="size" isAnimationActive={false} content={<Cellx x={0} y={0} width={0} height={0} name="" size={0} color="" />}>
          <Tooltip {...TIP} formatter={(v: number) => fmt(v)} />
        </Treemap>
      </ResponsiveContainer>
    </div>
  );
}

// Gantt: rows of bars over a week grid, with milestone diamonds.
export interface GRow { stream: string; task: string; start: number; end: number; milestone?: string }
export function Gantt({ rows, weeks }: { rows: GRow[]; weeks: number }) {
  return (
    <div tabIndex={0} className="overflow-x-auto">
      <div className="min-w-[640px]">
        <div className="grid text-xs text-ink-3 border-b border-line pb-1" style={{ gridTemplateColumns: `220px repeat(${weeks}, 1fr)` }}>
          <span>Workstream · activity</span>
          {Array.from({ length: weeks }, (_, i) => <span key={i} className="text-center">Week {i + 1}</span>)}
        </div>
        {rows.map((r, i) => (
          <div key={i} className="grid items-center border-b border-line/70 py-1.5" style={{ gridTemplateColumns: `220px repeat(${weeks}, 1fr)` }}>
            <span className="text-sm pr-3"><span className="text-ink-3">{r.stream}</span><br />{r.task}</span>
            <div className="relative h-6" style={{ gridColumn: `2 / span ${weeks}` }}>
              {Array.from({ length: weeks - 1 }, (_, k) => <span key={k} className="absolute top-0 bottom-0 w-px bg-line/70" style={{ left: `${((k + 1) / weeks) * 100}%` }} />)}
              <span className="absolute top-1 h-4 rounded-[4px] bg-s1/85" style={{ left: `${((r.start - 1) / weeks) * 100}%`, width: `${((r.end - r.start + 1) / weeks) * 100}%` }} />
              {r.milestone && (
                r.end >= weeks ? (
                  <span className="absolute -top-0.5 text-[11px] text-ink whitespace-nowrap flex items-center gap-1" style={{ right: 0 }}>
                    <span className="bg-surface px-1">{r.milestone}</span><span className="inline-block h-3 w-3 rotate-45 bg-s2" aria-hidden />
                  </span>
                ) : (
                  <span className="absolute -top-0.5 text-[11px] text-ink whitespace-nowrap flex items-center gap-1" style={{ left: `calc(${(r.end / weeks) * 100}% - 7px)` }}>
                    <span className="inline-block h-3 w-3 rotate-45 bg-s2" aria-hidden />{r.milestone}
                  </span>
                )
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Issue tree node: key question → branches → sub-questions → analyses.
export interface INode { id: string; q: string; status?: "answered" | "partly" | "open"; finding?: string; href?: string; children?: INode[] }

// Y-axis tick with a country flag before the label (for category axes).
import { Flag, type FlagCode } from "@/components/visual/indicators";
export function FlagTick(props: { x?: number; y?: number; payload?: { value: string }; flags: Record<string, FlagCode>; width?: number }) {
  const { x = 0, y = 0, payload, flags } = props;
  const label = payload?.value ?? "";
  const code = flags[label];
  return (
    <g transform={`translate(${x},${y})`}>
      <text x={code ? -24 : -4} y={0} dy={4} textAnchor="end" fontSize={11} fill="var(--ink-3)">{label}</text>
      {code && <foreignObject x={-20} y={-7} width={18} height={14}><Flag code={code} size={12} /></foreignObject>}
    </g>
  );
}

// Category-axis tick with an icon above a label wrapped to two lines.
export function IconTick(props: { x?: number; y?: number; payload?: { value: string }; icons: Record<string, LucideIcon> }) {
  const { x = 0, y = 0, payload, icons } = props;
  const label = payload?.value ?? "";
  const I: LucideIcon | undefined = icons[label];
  const words = label.split(" ");
  const lines: string[] = [""];
  for (const w of words) { const cur = lines[lines.length - 1]; if ((cur + " " + w).trim().length > 16 && cur) lines.push(w); else lines[lines.length - 1] = (cur + " " + w).trim(); }
  return (
    <g transform={`translate(${x},${y})`}>
      {I && <foreignObject x={-9} y={4} width={18} height={18}><I aria-hidden size={16} color="var(--ink-2)" /></foreignObject>}
      {lines.slice(0, 3).map((l, i) => <text key={i} x={0} y={I !== undefined ? 34 + i * 13 : 12 + i * 13} textAnchor="middle" fontSize={11} fill="var(--ink-3)">{l}</text>)}
    </g>
  );
}
