import { ImageResponse } from "next/og";
import { billByYear } from "@/lib/india";
import { facts } from "@/lib/storyline";

export const alt = "CBAM India: what Europe's carbon border costs Indian steel";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  const f = facts();
  const rows = billByYear();
  const max = Math.max(...rows.map((r) => r.total));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0e2238", color: "#e8edf2", padding: 64, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", fontSize: 28, color: "#b4c0cc" }}>CBAM India</div>
        <div style={{ display: "flex", fontSize: 58, fontWeight: 700, lineHeight: 1.1, maxWidth: 1000 }}>
          {`Europe's carbon border could cost about ${f.fmt.bn0(f.india.base)} on Indian steel by 2034. Verified data removes ${f.fmt.pct(f.verifyShare)} of the cost per tonne.`}
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 14, height: 120 }}>
          {rows.map((r) => (
            <div key={r.year} style={{ display: "flex", width: 72, height: Math.max(8, (r.total / max) * 120), background: "#e8590c", borderRadius: 4 }} />
          ))}
          <div style={{ display: "flex", flexDirection: "column", marginLeft: 24, fontSize: 24, color: "#b4c0cc" }}>
            <div style={{ display: "flex" }}>Yearly bill, 2026–34</div>
            <div style={{ display: "flex" }}>on EU default values</div>
            <div style={{ display: "flex" }}>cbam-india.vercel.app</div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
