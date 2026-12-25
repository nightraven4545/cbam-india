"use client";

import { Matrix2x2, type MPoint } from "@/components/consulting/charts";

// Both axes are analyst scores; the three moves the model can price carry their € per tonne in the table and cards.
export function Prioritisation({ points }: { points: MPoint[] }) {
  return (
    <Matrix2x2 points={points} labelKey="label" xMid={2.75} yMid={3.5} height={440} zRange={[160, 160]}
      xLabel="Ease (1 hard, 5 easy)" yLabel="Value over 2026–34 (1 low, 5 high)"
      xFmt={(v) => v.toFixed(1)} yFmt={(v) => v.toFixed(1)}
      quadrants={["Big bets: plan and stage", "Quick wins: do now", "Later", "Easy fillers: bundle"]} />
  );
}
