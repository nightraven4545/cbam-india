// All-India exhibits as plain HTML bars. No hooks, so they render on server pages.
import { ProductIcon } from "@/components/visual/products";
import { Flag, type FlagCode } from "@/components/visual/indicators";

const eur = (n: number) => `€${Math.round(n).toLocaleString("en-IN")}`;
const kt = (n: number) => `${Math.round(n).toLocaleString("en-IN")} kt`;

// Range tests around the headline: one bar per test, measured from the base case.
export function RangeTests({ base, tests }: { base: number; tests: { label: string; value: number }[] }) {
  const lo = 10e9, hi = 18e9, x = (v: number) => ((v - lo) / (hi - lo)) * 100;
  return (
    <div>
      <ul className="space-y-2.5">
        {tests.map((t) => (
          <li key={t.label} className="grid gap-x-4 gap-y-1 sm:grid-cols-[minmax(0,320px)_1fr_64px] items-center text-sm">
            <span className="text-ink-2">{t.label}</span>
            <span className="relative block h-5 rounded bg-sunken" role="img" aria-label={`${t.label}: €${(t.value / 1e9).toFixed(1)}bn against a base of €${(base / 1e9).toFixed(1)}bn`}>
              <span className={`absolute inset-y-0.5 rounded-sm ${t.value < base ? "bg-s1" : "bg-s2"}`} style={{ left: `${x(Math.min(base, t.value))}%`, width: `${Math.max(0.6, Math.abs(x(t.value) - x(base)))}%` }} />
              <span aria-hidden className="absolute inset-y-0 w-0.5 bg-ink" style={{ left: `${x(base)}%` }} />
            </span>
            <span className="font-cond text-lg font-semibold tabular-nums sm:text-right">€{(t.value / 1e9).toFixed(1)}bn</span>
          </li>
        ))}
      </ul>
      <p className="flex flex-wrap gap-4 text-xs text-ink-2 mt-3">
        <span className="inline-flex items-center gap-1.5"><span aria-hidden className="inline-block h-3 w-0.5 bg-ink" />Base case, €{(base / 1e9).toFixed(1)}bn</span>
        <span className="inline-flex items-center gap-1.5"><span aria-hidden className="inline-block h-2.5 w-4 rounded-sm bg-s1" />Lowers the bill</span>
        <span className="inline-flex items-center gap-1.5"><span aria-hidden className="inline-block h-2.5 w-4 rounded-sm bg-s2" />Raises it</span>
        <span>Axis runs from €10bn to €18bn</span>
      </p>
    </div>
  );
}

// India's quota by product against what it shipped in 2025, with the CBAM share of the price.
export interface QuotaRow { id: string; name: string; kt: [number, number, number]; quota: [number, number]; share: number }
export function QuotaChart({ rows }: { rows: QuotaRow[] }) {
  const max = Math.max(...rows.map((r) => Math.max(r.kt[2], r.quota[0] + r.quota[1])));
  const w = (v: number) => `${(v / max) * 100}%`;
  return (
    <div>
      <ul className="space-y-3">
        {rows.map((r) => {
          const q = r.quota[0] + r.quota[1], over = r.kt[2] > q;
          return (
            <li key={r.id} className="grid gap-x-4 gap-y-1 grid-cols-[1fr_auto] sm:grid-cols-[190px_1fr_190px] items-center text-sm">
              <span className="font-medium">{r.name}</span>
              <span className="text-xs text-right sm:order-3 sm:text-left tabular-nums"><strong className="font-cond text-base">{Math.round(r.share * 100)}%</strong> of the price<span className="block text-ink-3">{kt(r.kt[2])} shipped, {kt(q)} allowed</span></span>
              <span className="relative col-span-2 sm:col-span-1 flex h-6 rounded bg-sunken" role="img" aria-label={`${r.name}: quota ${kt(q)}, of which ${kt(r.quota[1])} rests on India's trade-partner status; ${kt(r.kt[2])} shipped in 2025`}>
                <span className="h-full rounded-l bg-s1" style={{ width: w(r.quota[0]) }} />
                <span className="h-full rounded-r" style={{ width: w(r.quota[1]), background: "repeating-linear-gradient(135deg, var(--s1) 0 4px, color-mix(in oklab, var(--s1) 45%, var(--surface)) 4px 8px)" }} />
                <span aria-hidden className={`absolute -inset-y-1 w-1 rounded-sm ${over ? "bg-s2" : "bg-ink"}`} style={{ left: `calc(${w(r.kt[2])} - 2px)` }} />
              </span>
            </li>
          );
        })}
      </ul>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-2 mt-4" aria-label="Legend">
        <li className="inline-flex items-center gap-1.5"><span aria-hidden className="inline-block h-2.5 w-4 rounded-sm bg-s1" />Quota open to India like any WTO member</li>
        <li className="inline-flex items-center gap-1.5"><span aria-hidden className="inline-block h-2.5 w-4 rounded-sm" style={{ background: "repeating-linear-gradient(135deg, var(--s1) 0 3px, color-mix(in oklab, var(--s1) 45%, var(--surface)) 3px 6px)" }} />Quota that rests on its trade-partner status (open today)</li>
        <li className="inline-flex items-center gap-1.5"><span aria-hidden className="inline-block h-3 w-1 rounded-sm bg-s2" />2025 shipments above the quota</li>
        <li className="inline-flex items-center gap-1.5"><span aria-hidden className="inline-block h-3 w-1 rounded-sm bg-ink" />2025 shipments within it</li>
      </ul>
    </div>
  );
}

// Which product to ship first: the share of its price CBAM takes, and whether last year's shipments still fit the quota.
export function ProductRank({ rows }: { rows: QuotaRow[] }) {
  const max = Math.max(...rows.map((r) => r.share));
  return (
    <ol className="divide-y divide-line">
      {rows.map((r) => {
        const over = r.kt[2] - r.quota[0] - r.quota[1];
        return (
          <li key={r.id} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 py-2 text-sm sm:grid-cols-[220px_1fr_170px]">
            <span className="flex items-center gap-2.5 font-medium"><ProductIcon id={r.id} className="text-ink-2" />{r.name}</span>
            <span className="text-right text-xs text-ink-2 sm:order-3 sm:text-left">{over > 0 ? `${kt(over)} over the quota` : <span className="font-medium text-s3i">Fits the quota</span>}</span>
            <span className="col-span-2 flex items-center gap-2 sm:col-span-1">
              <span aria-hidden className={`block h-5 rounded-sm ${r.share < 0.3 ? "bg-s3" : r.share < 0.45 ? "bg-neutral" : "bg-s2"}`} style={{ width: `${(r.share / max) * 82}%` }} />
              <strong className="font-cond text-base tabular-nums">{Math.round(r.share * 100)}%</strong>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

// One row per item: label, bar, value. Used for the default-value ladder and the cost by product.
export interface BarRow { key: string; label: string; flag?: FlagCode; product?: string; value: number; text: string; sub?: string; strong?: boolean }
export function BarRows({ rows, mark, markLabel }: { rows: BarRow[]; mark?: number; markLabel?: string }) {
  const max = Math.max(...rows.map((r) => r.value)) * 1.02;
  return (
    <div>
      <ul className="space-y-2">
        {rows.map((r) => (
          <li key={r.key} className="grid grid-cols-[1fr_auto] sm:grid-cols-[210px_1fr_170px] items-center gap-x-3 gap-y-1 text-sm">
            <span className={`inline-flex items-center gap-2 ${r.strong ? "font-semibold" : ""}`}>{r.flag ? <Flag code={r.flag} size={12} /> : null}{r.product ? <ProductIcon id={r.product} size={20} className="text-ink-2" /> : null}{r.label}</span>
            <span className="text-right sm:order-3 sm:text-left tabular-nums"><span className="font-semibold">{r.text}</span>{r.sub && <span className="text-xs text-ink-3"> {r.sub}</span>}</span>
            <span className="relative col-span-2 sm:col-span-1 block h-4 rounded bg-sunken" aria-hidden>
              <span className="absolute inset-y-0 left-0 rounded" style={{ width: `${(r.value / max) * 100}%`, background: r.strong ? "var(--s2)" : "var(--neutral)" }} />
              {mark !== undefined && <span className="absolute -inset-y-0.5 w-0.5 bg-ink" style={{ left: `${(mark / max) * 100}%` }} />}
            </span>
          </li>
        ))}
      </ul>
      {markLabel && <p className="text-xs text-ink-2 mt-3 inline-flex items-center gap-1.5"><span aria-hidden className="inline-block h-3 w-0.5 bg-ink" />{markLabel}</p>}
    </div>
  );
}
export { eur };
