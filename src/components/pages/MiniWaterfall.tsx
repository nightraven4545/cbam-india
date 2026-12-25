"use client";

import { Banknote, Bug, Database, Euro, Gauge, Recycle, Scale, ShieldCheck, TriangleAlert, CalendarClock } from "lucide-react";
import { Waterfall, type WStep } from "@/components/consulting/charts";

// Icons by step label (labels come from roadmap.ts valueAtStake and vintage.ts bridge).
const ICONS = {
  "On EU default values": TriangleAlert, "Verify emissions": ShieldCheck, "Efficiency stack": Gauge, "Scrap + biochar": Recycle, "Left to pay": Euro,
  "Published 31 October": CalendarClock, "Default route fixed": Bug, "All Indian steel": Database, "Carbon price": Banknote, "EU steel quota": Scale, "This edition": Euro,
};
const sign = (n: number) => (n < 0 ? "−" : "");
const FMT = {
  tonne: (n: number) => `${sign(n)}€${Math.round(Math.abs(n))}`,
  bn: (n: number) => `${sign(n)}€${Math.abs(n / 1e9).toFixed(Math.abs(n) >= 1e10 ? 1 : 2)}bn`,
};

export default function MiniWaterfall({ steps, height, unit = "tonne" }: { steps: WStep[]; height?: number; unit?: keyof typeof FMT }) {
  return <Waterfall steps={steps} height={height} icons={ICONS} fmt={FMT[unit]} />;
}
