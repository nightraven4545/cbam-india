// The 31 October 2026 edition, frozen, so the "what changed" bridge is computed and tested rather than typed.
import { YEARS, cbamCostPerTonne } from "./cbam";
import { indiaBill } from "./india";

export const OCTOBER = {
  total: 14704.6e6, // € 2026–34: five mills on default values, each on its own route benchmark
  volumeMt: 3.65, // estimated EU sales of the five mills
  price: (y: number) => 82.32 * Math.pow(1.03, y - 2026), // third-quarter 2026 price, then 3% a year
};
export type Cause = "Correction" | "Data" | "Market" | "Rule";
export interface BridgeStep { label: string; value: number; total?: boolean; cause?: Cause; why?: string }

export function bridge(): BridgeStep[] {
  const { total, volumeMt, price } = OCTOBER;
  const corrected = YEARS.reduce((a, year) => a + cbamCostPerTonne({ year, mode: "default", defaultValue: 4.28, actual: 0, benchmark: 1.37, price: price(year) }).net, 0) * volumeMt * 1e6;
  const allSteel = indiaBill({ price, quota: false }), market = indiaBill({ quota: false }), now = indiaBill();
  return [
    { label: "Published 31 October", value: total, total: true },
    { label: "Default route fixed", value: corrected - total, cause: "Correction", why: "Goods on default values use India's assigned route benchmark (1.370), not each mill's own. Our error." },
    { label: "All Indian steel", value: allSteel - corrected, cause: "Data", why: "Official 2025 trade by product (4.06 Mt) replaces estimated volumes for five mills (3.65 Mt). Stainless and alloy steel have higher default values." },
    { label: "Carbon price", value: market - allSteel, cause: "Market", why: "Four 2026 quarterly prices and the futures path to 2029 replace the third-quarter price growing 3% a year." },
    { label: "EU steel quota", value: now - market, cause: "Rule", why: "Since 1 July 2026 a 50% duty applies above India's 1.94 Mt quota. Tonnes above it are assumed not to ship." },
    { label: "This edition", value: now, total: true },
  ];
}
