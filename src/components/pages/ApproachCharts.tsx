"use client";

import { Gantt, type GRow } from "@/components/consulting/charts";

export function Plan({ rows }: { rows: GRow[] }) { return <Gantt rows={rows} weeks={6} />; }
