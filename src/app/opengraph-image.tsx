import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { facts } from "@/lib/storyline";

export const alt = "CBAM India: what Europe's carbon border costs Indian steel";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OG() {
  const { fmt, ...f } = facts();
  const photo = `data:image/jpeg;base64,${(await readFile(join(process.cwd(), "src/photos/coils.jpg"))).toString("base64")}`;
  const font = (w: number) => readFile(join(process.cwd(), `node_modules/@fontsource/ibm-plex-sans-condensed/files/ibm-plex-sans-condensed-latin-${w}-normal.woff`));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#0b1f36", color: "#eef3f8", fontFamily: "Plex" }}>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img src={photo} width={1200} height={800} style={{ position: "absolute", top: -90, left: 0 }} />
        <div style={{ position: "absolute", top: 0, left: 0, width: 1200, height: 630, display: "flex", background: "linear-gradient(90deg, rgba(8,20,35,.95) 0%, rgba(8,20,35,.86) 55%, rgba(8,20,35,.35) 100%)" }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 64, width: "100%" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 40, fontWeight: 700 }}>
            <svg width="56" height="56" viewBox="0 0 32 32" fill="none">
              <path d="M18 5.2A11 11 0 1 0 18 26.8M18 11.4A5 5 0 1 0 18 20.6" stroke="#eef3f8" strokeWidth="3.4" />
              <path d="M23.4 7.9a11 11 0 0 1 0 16.2" stroke="#f0743a" strokeWidth="3.4" />
              <path d="M20.7 1.5v29" stroke="#eef3f8" strokeWidth="1.8" />
            </svg>
            CBAM India
          </div>
          <div style={{ display: "flex", fontSize: 72, fontWeight: 700, lineHeight: 1.08, maxWidth: 820 }}>
            {`Europe's carbon border could cost Indian steel about ${fmt.bn0(f.india.base)} by 2034`}
          </div>
          <div style={{ display: "flex", fontSize: 32, fontWeight: 500, color: "#c3d0de" }}>
            {`Verified data removes ${fmt.pct(f.verifyShare)} of the cost per tonne  ·  cbam-india.vercel.app`}
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Plex", data: await font(500), weight: 500 as const }, { name: "Plex", data: await font(700), weight: 700 as const }] },
  );
}
