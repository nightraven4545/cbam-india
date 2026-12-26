// Steel product symbols, drawn on the same 24 px grid and stroke as the icon set. Decorative: the name is always beside them.
import type { ReactNode } from "react";

const SHAPES = {
  coil: <><ellipse cx="8" cy="12" rx="5" ry="8" /><ellipse cx="8" cy="12" rx="1.8" ry="3" /><path d="M8 4h8c2.8 0 5 3.6 5 8s-2.2 8-5 8H8" /></>,
  sheet: <><path d="M3 15 9 7h12l-6 8Z" /><path d="M3 18h12l6-8" /></>,
  plate: <><path d="M2.5 13 8 8h13.5L16 13Z" /><path d="M2.5 13v4H16v-4M16 17l5.5-5V8" /></>,
  tube: <><ellipse cx="6" cy="12" rx="3.2" ry="5" /><ellipse cx="6" cy="12" rx="1.3" ry="2.4" /><path d="M6 7h12.5c1.7 0 3 2.2 3 5s-1.3 5-3 5H6" /></>,
  bar: <><path d="M3 9.5h15l3-2.5H6ZM3 9.5V12h15V9.5M18 12l3-2.5V7" /><path d="M3 15.5h15l3-2.5M3 15.5V18h15v-2.5M18 18l3-2.5V13" /></>,
  wire: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="5.8" /><circle cx="12" cy="12" r="3" /><path d="m18 18 3 3" /></>,
  fastener: <><path d="m8 3 4-1 4 1v4l-4 1-4-1Z" /><path d="M10 8v13h4V8M10 12l4-1.5M10 15.5l4-1.5M10 19l4-1.5" /></>,
} as const satisfies Record<string, ReactNode>;

const BY_ID: Record<string, keyof typeof SHAPES> = {
  hr: "coil", cr: "coil", sshr: "coil", sscr: "coil", metal: "sheet", organic: "sheet", tin: "sheet", plate: "plate", ssplate: "plate", semi: "plate", ingot: "plate",
  ssbar: "bar", long: "bar", struct: "bar", sswire: "wire", ssrod: "wire", sstube: "tube", gaspipe: "tube", linepipe: "tube", welded: "tube", othertube: "tube", cast: "tube", fitting: "tube", fastener: "fastener",
};

export function ProductIcon({ id, size = 22, className = "" }: { id: string; size?: number; className?: string }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round" className={`shrink-0 ${className}`}>
      {SHAPES[BY_ID[id] ?? "plate"]}
    </svg>
  );
}
