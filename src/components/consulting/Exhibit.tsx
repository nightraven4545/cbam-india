"use client";

import { useState } from "react";
import { ChartColumn, ChevronDown, Plus, Table2 } from "lucide-react";

export interface TableData { columns: string[]; rows: (string | number)[][] }

// A numbered exhibit: short title, chart, what it means for a mill, then the source folded away. The table view is the accessible twin.
export function Exhibit({ n, level = 2, title, subtitle, so, source, table, children, controls }: {
  n?: number; level?: 2 | 3; title: string; subtitle?: string; so?: React.ReactNode; source?: React.ReactNode; table?: TableData; children: React.ReactNode; controls?: React.ReactNode;
}) {
  const [asTable, setAsTable] = useState(false);
  const H = level === 3 ? "h3" : "h2"; // 3 when a section heading sits above the exhibit
  return (
    <figure id={n !== undefined ? `exhibit-${n}` : undefined} className="min-w-0 scroll-mt-20 rounded-xl border border-line bg-surface p-4 sm:p-6 shadow-[0_1px_2px_rgb(11_31_54/0.04)]">
      <figcaption className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-[70ch]">
          <H className="font-cond text-xl sm:text-2xl font-semibold leading-tight text-balance">{title}</H>
          {subtitle && <p className="text-sm text-ink-2 mt-1">{subtitle}</p>}
        </div>
        {table && (
          <button type="button" onClick={() => setAsTable((v) => !v)} aria-pressed={asTable} className="chip">
            {asTable ? <ChartColumn aria-hidden size={13} /> : <Table2 aria-hidden size={13} />}{asTable ? "Show chart" : "Show table"}
          </button>
        )}
      </figcaption>
      {controls && <div className="mt-4">{controls}</div>}
      <div className="mt-4">
        {asTable && table ? (
          <div tabIndex={0} className="overflow-x-auto">
            <table className="dtable">
              <thead><tr>{table.columns.map((c) => <th key={c}>{c}</th>)}</tr></thead>
              <tbody>{table.rows.map((r, i) => <tr key={i}>{r.map((x, j) => <td key={j} className={typeof x === "number" ? "num" : ""}>{typeof x === "number" ? x.toLocaleString("en-IN", { maximumFractionDigits: 2 }) : x}</td>)}</tr>)}</tbody>
            </table>
          </div>
        ) : children}
      </div>
      {so && <p className="mt-5 rounded-lg bg-sunken px-4 py-3 text-[15px]"><span className="font-semibold">What this means for you: </span>{so}</p>}
      {(source || n !== undefined) && (
        <div className="mt-4 flex items-start justify-between gap-4 text-xs text-ink-3">
          {source ? (
            <details className="fold group min-w-0">
              <summary className="inline-flex items-center gap-1 rounded font-medium text-ink-2 hover:text-ink">Source and method<ChevronDown aria-hidden size={13} className="transition-transform group-open:rotate-180" /></summary>
              <p className="mt-2 max-w-[95ch] leading-relaxed"><span className="hidden print:inline">Source: </span>{source}</p>
            </details>
          ) : <span />}
          {n !== undefined && <a href={`#exhibit-${n}`} className="shrink-0 hover:text-ink hover:underline">Exhibit {n}</a>}
        </div>
      )}
    </figure>
  );
}

// Supporting exhibits, one click away. Browsers open the fold by themselves when a link points at something inside it.
export function MoreEvidence({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <details className="fold group">
      <summary className="flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-3 text-sm font-medium hover:border-ink-3">
        <Plus aria-hidden size={16} className="shrink-0 text-s1i transition-transform group-open:rotate-45" />{label}
      </summary>
      <div className="mt-4 grid gap-6">{children}</div>
    </details>
  );
}
