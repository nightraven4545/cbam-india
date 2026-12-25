"use client";

import { Matrix2x2, type MPoint } from "@/components/consulting/charts";

// Both axes are analyst scores; the three moves the model can price carry their € per tonne in the table and cards.
export function Prioritisation({ points }: { points: MPoint[] }) {
  return (
    <Matrix2x2 points={points} labelKey="label" xMid={2.75} yMid={3.5} height={440} zRange={[160, 160]} ticks={[1, 2, 3, 4, 5]}
      xLabel="Ease (1 hard, 5 easy)" yLabel="Value over 2026–34 (1 low, 5 high)"
      xFmt={String} yFmt={String}
      quadrants={["Big bets", "Quick wins", "Later", "Easy extras"]} />
  );
}
