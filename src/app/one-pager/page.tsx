import type { Metadata } from "next";
import QRCode from "qrcode";
import { Clock, Download, Factory, Flame, Handshake, Landmark, Ship, ShieldCheck, Target, TriangleAlert, Users, type LucideIcon } from "lucide-react";
import { facts } from "@/lib/storyline";
import { billByYear, quotaRows } from "@/lib/india";
import { PRICE_BASIS } from "@/lib/cbam";
import { scorecard, SCORECARD_RULES, type Level } from "@/lib/exhibits";
import { Flag } from "@/components/visual/indicators";
import { Logo } from "@/components/visual/Logo";

export const metadata: Metadata = { title: "One-page summary", description: "A one-page A4 summary of the CBAM India analysis: the bill, who is exposed and what to do." };

const URL = "https://cbam-india.vercel.app";
const RAG: Record<Level, string> = { red: "#c2410c", amber: "#b7791f", green: "#15803d" };

// Yearly bill on default values, 2026–34.
function BillMini({ d }: { d: { year: number; total: number }[] }) {
  const W = 340, H = 134, L = 34, B = 18, T = 14, pw = W - L - 6, ph = H - T - B, bw = pw / d.length;
  const max = Math.ceil(Math.max(...d.map((x) => x.total)) / 5e8) * 5e8;
  const y = (n: number) => T + ph - (n / max) * ph;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Yearly CBAM bill on Indian steel, 2026 to 2034, on default values">
      {[0, max / 2, max].map((n) => <g key={n}><line x1={L} x2={L + pw} y1={y(n)} y2={y(n)} stroke="var(--line)" /><text x={L - 4} y={y(n) + 3} textAnchor="end" fontSize={8} fill="var(--ink-3)">€{(n / 1e9).toFixed(1)}bn</text></g>)}
      {d.map((p, i) => (
        <g key={p.year}>
          <rect x={L + i * bw + 3} y={y(p.total)} width={bw - 6} height={y(0) - y(p.total)} rx={2} fill="var(--s2)" fillOpacity={p.year > 2029 ? 0.6 : 1} />
          <text x={L + i * bw + bw / 2} y={y(p.total) - 3} textAnchor="middle" fontSize={8} fontWeight={600} fill="var(--ink)">{(p.total / 1e9).toFixed(1)}</text>
          <text x={L + i * bw + bw / 2} y={H - 4} textAnchor="middle" fontSize={8} fill="var(--ink-3)">{p.year}</text>
        </g>
      ))}
    </svg>
  );
}

// Cost of one tonne, with signed deltas.
function WaterfallMini({ steps }: { steps: { label: string; value: number; total?: boolean }[] }) {
  const W = 340, H = 134, T = 14, B = 28, L = 4, pw = W - L - 4, ph = H - T - B;
  const max = steps[0].value;
  const bw = pw / steps.length;
  const y = (n: number) => T + ph - (n / max) * ph;
  let run = 0;
  const short: Record<string, string> = { "On EU default values": "On defaults", "Verify emissions": "Verify", "Efficiency stack": "Efficiency", "Scrap + biochar": "Scrap, biochar" };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="CBAM on one tonne, from default values to what is left">
      <line x1={L} x2={W - 4} y1={y(0)} y2={y(0)} stroke="var(--ink-3)" />
      {steps.map((s, i) => {
        const from = s.total ? 0 : run, to = s.total ? s.value : run + s.value;
        if (!s.total) run = to; else run = s.value;
        const top = y(Math.max(from, to)), h = Math.max(1.5, Math.abs(y(from) - y(to)));
        const fill = s.total ? "var(--neutral)" : "var(--s3)";
        return (
          <g key={s.label}>
            <rect x={L + i * bw + 4} y={top} width={bw - 8} height={h} rx={2} fill={fill} />
            <text x={L + i * bw + bw / 2} y={top - 3} textAnchor="middle" fontSize={8} fontWeight={600} fill="var(--ink)">{s.total ? "" : "−"}€{Math.round(Math.abs(s.value))}</text>
            <text x={L + i * bw + bw / 2} y={H - 14} textAnchor="middle" fontSize={8} fill="var(--ink-2)">{short[s.label] ?? s.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

function Section({ k, title, children, className = "" }: { k: string; title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={className}>
      <p className="text-[8.5px] font-semibold uppercase tracking-[0.08em] text-s1i">{k}</p>
      <h2 className="font-cond text-[14px] font-semibold leading-tight mt-0.5 mb-2">{title}</h2>
      {children}
    </section>
  );
}

export default async function OnePager() {
  const f = facts();
  const { eur, m, bn, bn0, pct } = f.fmt;
  const sc = scorecard();
  const quota = quotaRows();
  const qr = await QRCode.toString(URL, { type: "svg", margin: 0, color: { dark: "#0b1f36", light: "#ffffff" } });
  const recs: { I: LucideIcon; t: string; v: string; when: string; who: string }[] = [
    { I: ShieldCheck, t: "Verify every EU-bound tonne", v: `${eur(f.vas.onDefaults - f.vas.verified)}/t`, when: "By Sep 2027", who: "Producers" },
    { I: Flame, t: "Cut real emissions: efficiency, scrap, biochar", v: `${eur(f.vas.verified - f.vas.residual)}/t`, when: "2026–29", who: "Producers" },
    { I: Handshake, t: "Hedge the price and index EU contracts", v: "Margin", when: "Next contract round", who: "Producers" },
    { I: Ship, t: "Fill the quotas where CBAM takes the least of the price", v: `${pct(quota[0].share)}–${pct(quota[quota.length - 1].share)}`, when: "Every quarter", who: "Producers" },
    { I: Landmark, t: "Finish CCTS for steel; drop the export levy", v: `≤ ${m(f.ccts[1])}`, when: "2027", who: "Government" },
  ];
  const kpis: { I: LucideIcon; v: string; l: string; tone: string }[] = [
    { I: TriangleAlert, v: `About ${bn0(f.india.base)}`, l: `2026–34 bill if every tonne stays on default values (${bn0(f.india.low)}–${bn0(f.india.high).slice(1)})`, tone: "s2i" },
    { I: Factory, v: bn(f.india.exporters), l: "of it on Indian exporters if half is passed back (assumption)", tone: "ink" },
    { I: Target, v: `${eur(f.defaultPerT)} → ${eur(f.verifiedPerT)}`, l: "per tonne of coil in 2026: default against verified", tone: "s3i" },
    { I: ShieldCheck, v: pct(f.verifyShare), l: "of the cost per tonne goes with verified data", tone: "s1i" },
  ];

  return (
    <div className="flex flex-col items-center gap-4">
      <a href="/CBAM-India-one-pager.pdf" download className="btn btn-primary print:hidden"><Download aria-hidden size={15} />Download the PDF (A4)</a>
      <div tabIndex={0} role="region" aria-label="One-page summary, A4" className="max-w-full overflow-x-auto print:overflow-visible">
        <article className="onepager paper relative w-[210mm] h-[297mm] overflow-hidden bg-surface text-ink shadow-[0_8px_30px_rgb(11_31_54/0.18)] print:shadow-none text-[10px] leading-[1.4]">
          {/* Header band */}
          <header className="bg-masthead text-on-dark px-[12mm] pt-[9mm] pb-[7mm]">
            <div className="flex items-center justify-between text-[8.5px] text-on-dark-2">
              <span className="inline-flex items-center gap-1.5"><Flag code="IN" size={9} /><span>→</span><Flag code="EU" size={9} /><span className="ml-1 font-semibold tracking-[0.08em] uppercase text-on-dark">CBAM India · Executive summary</span></span>
              <span>January 2027 edition · cbam-india.vercel.app</span>
            </div>
            <h1 className="font-cond text-[24px] font-semibold leading-[1.12] mt-3 max-w-[165mm]">
              Europe&apos;s carbon border could cost about {bn0(f.india.base)} on Indian steel by 2034 if every tonne stays on default values. Verified data removes {pct(f.verifyShare)} of the cost per tonne.
            </h1>
            <p className="text-on-dark-2 mt-2 max-w-[170mm] text-[10px]">
              EU importers have owed CBAM since 1 January 2026 and start buying certificates in February 2027. The figure is a ceiling: at over €400 a tonne from 2029 much of this trade would stop. It assumes 2025 trade, inside India&apos;s 1.94 million tonne EU quota.
            </p>
          </header>

          <div className="px-[12mm] -mt-[5mm]">
            {/* KPI tiles */}
            <div className="grid grid-cols-4 gap-[3mm]">
              {kpis.map((k) => (
                <div key={k.l} className="rounded-[6px] bg-surface border border-line p-[3mm] shadow-[0_2px_6px_rgb(11_31_54/0.08)]">
                  <k.I aria-hidden size={14} style={{ color: `var(--${k.tone === "ink" ? "ink" : k.tone})` }} />
                  <p className="font-cond text-[17px] font-semibold leading-none mt-1.5" style={{ color: `var(--${k.tone === "ink" ? "ink" : k.tone})` }}>{k.v}</p>
                  <p className="text-[8.5px] text-ink-2 mt-1 leading-snug">{k.l}</p>
                </div>
              ))}
            </div>

            {/* Charts row */}
            <div className="grid grid-cols-2 gap-[6mm] mt-[5mm]">
              <Section k="The problem" title={`The bill climbs from ${bn(f.bill26)} in 2026 to ${bn(f.bill34)} in 2034`}>
                <BillMini d={billByYear()} />
                <p className="text-[8px] text-ink-2 mt-1">€ bn a year, all Indian steel, default values. Lighter bars: after the last market price (2029)</p>
              </Section>
              <Section k="The prize" title={`One tonne: ${eur(f.vas.onDefaults)} can become ${eur(f.vas.residual)}`}>
                <WaterfallMini steps={f.vas.steps} />
                <p className="text-[8px] text-ink-2 mt-1">€ per tonne of coil, 2026–34 average, five largest mills, before project costs</p>
              </Section>
            </div>

            {/* Scorecard + findings */}
            <div className="grid grid-cols-[1.25fr_1fr] gap-[6mm] mt-[4mm]">
              <Section k="Who is exposed" title="Executive scorecard: red, amber, green on five risks">
                <table className="w-full text-[8.5px]">
                  <thead><tr className="text-ink-3"><th className="text-left font-medium pb-1">Producer</th>{SCORECARD_RULES.map((r) => <th key={r.k} className="font-medium pb-1 px-0.5 leading-tight">{r.label.replace("Cost of staying on defaults (2026)", "Default penalty").replace("Route benchmark risk", "Route risk").replace("EU margin kept in 2030", "Margin kept").replace("2030 cost per tonne", "2030 €/t").replace("2030 vs 2026 cost", "2030 step")}</th>)}</tr></thead>
                  <tbody>
                    {sc.map((r) => (
                      <tr key={r.p.id} className="border-t border-line">
                        <td className="py-[3px]"><span className="inline-flex items-center gap-1.5"><Logo id={r.p.id} name={r.p.name} size={13} />{r.p.name.replace(" (India)", "").replace("Jindal Steel (JSPL)", "JSPL")}</span></td>
                        {SCORECARD_RULES.map((k) => <td key={k.k} className="text-center"><span className="inline-block h-[9px] w-[9px] rounded-full align-middle" style={{ background: RAG[r.cells[k.k].level] }} title={r.cells[k.k].level} /></td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="flex gap-3 text-[8px] text-ink-2 mt-1.5">
                  {(["red", "amber", "green"] as Level[]).map((l) => <span key={l} className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full" style={{ background: RAG[l] }} />{l === "red" ? "High risk" : l === "amber" ? "Watch" : "Low risk"}</span>)}
                </p>
              </Section>
              <Section k="What we found" title="Four findings behind the plan">
                <ul className="space-y-1.5 text-ink-2">
                  <li className="flex gap-1.5"><span className="font-cond font-semibold text-s1i text-[11px] leading-none mt-px">1</span><span><strong className="text-ink">Missing data costs more than carbon.</strong> Verification saves {eur(f.vas.onDefaults - f.vas.verified)} a tonne before any plant is touched.</span></li>
                  <li className="flex gap-1.5"><span className="font-cond font-semibold text-s1i text-[11px] leading-none mt-px">2</span><span><strong className="text-ink">An export levy earns nothing.</strong> The EU credits only a carbon price charged on all output.</span></li>
                  <li className="flex gap-1.5"><span className="font-cond font-semibold text-s1i text-[11px] leading-none mt-px">3</span><span><strong className="text-ink">Renewables don&apos;t cut steel CBAM.</strong> Only direct emissions are charged today.</span></li>
                  <li className="flex gap-1.5"><span className="font-cond font-semibold text-s1i text-[11px] leading-none mt-px">4</span><span><strong className="text-ink">Verified coil still loses to Türkiye</strong> above {eur(f.xTurkey)} a tonne of CO₂, which is below today&apos;s price.</span></li>
                </ul>
              </Section>
            </div>

            {/* Recommendations */}
            <Section k="What to do" title="Five moves, in order of priority" className="mt-[4mm]">
              <ol className="grid gap-[1.6mm]">
                {recs.map((r, i) => (
                  <li key={r.t} className={`grid grid-cols-[18px_22px_1fr_70px_96px_70px] items-center gap-2 rounded-[6px] px-[3mm] py-[1.5mm] ${i === 0 ? "bg-masthead text-on-dark" : "bg-sunken"}`}>
                    <span className={`font-cond text-[14px] font-semibold ${i === 0 ? "text-on-dark-accent" : "text-ink-3"}`}>{i + 1}</span>
                    <r.I aria-hidden size={15} className={i === 0 ? "text-on-dark-accent" : "text-s1i"} />
                    <span className="font-semibold text-[10.5px]">{r.t}</span>
                    <span className={`font-cond text-[13px] font-semibold text-right ${i === 0 ? "" : "text-s3i"}`}>{r.v}</span>
                    <span className={`inline-flex items-center gap-1 text-[8.5px] ${i === 0 ? "text-on-dark-2" : "text-ink-2"}`}><Clock aria-hidden size={10} />{r.when}</span>
                    <span className={`inline-flex items-center gap-1 text-[8.5px] ${i === 0 ? "text-on-dark-2" : "text-ink-2"}`}>{r.who === "Government" ? <Landmark aria-hidden size={10} /> : <Factory aria-hidden size={10} />}{r.who}</span>
                  </li>
                ))}
              </ol>
            </Section>

            {/* Policy + MSME strip */}
            <div className="grid grid-cols-2 gap-[4mm] mt-[4mm]">
              <div className="rounded-[6px] border border-line p-[3mm] flex gap-2.5">
                <Landmark aria-hidden size={18} className="text-s1i shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">For government: finish the carbon market</p>
                  <p className="text-ink-2 mt-0.5">The EU lists CCTS, but its steel targets are a draft, so the credit is zero today. A €20 price on all steel would cost about {bn(f.allOutput.paid)} a year for about {bn(f.allOutput.credited)} of EU credit.</p>
                </div>
              </div>
              <div className="rounded-[6px] border border-line p-[3mm] flex gap-2.5">
                <Users aria-hidden size={18} className="text-s3i shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">For MSMEs: CBAM is already here</p>
                  <p className="text-ink-2 mt-0.5">Fasteners, tubes and structures worth <strong className="text-ink">€{f.dsIn.toFixed(1)}bn</strong> are in scope today; the agreed 2028 extension touches headings worth up to €{f.dsAgreed.toFixed(1)}bn.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <footer className="absolute bottom-0 inset-x-0 bg-masthead text-on-dark-2 px-[12mm] py-[4mm] flex items-center gap-[5mm] text-[7.5px] leading-snug">
            <span className="shrink-0 rounded-[4px] bg-white p-[1.2mm] w-[17mm] h-[17mm] [&_svg]:w-full [&_svg]:h-full" aria-label={`QR code linking to ${URL}`} role="img" dangerouslySetInnerHTML={{ __html: qr }} />
            <div className="flex-1">
              <p className="text-on-dark text-[9px] font-semibold">Explore the interactive model, roadmap and sources at cbam-india.vercel.app</p>
              <p className="mt-1">Method: Regulation (EU) 2023/956; Implementing Regulations (EU) 2025/2620, 2026/1740 and 2026/2819; Eurostat 2025 trade. Price: {PRICE_BASIS}. Mill intensities are estimates (grade D). Not investment advice.</p>
            </div>
            <p className="shrink-0 text-right">Prepared by<br /><span className="text-on-dark font-semibold">Shreshtha</span><br /><span className="text-on-dark font-semibold">DogInfantry</span></p>
          </footer>
        </article>
      </div>
    </div>
  );
}
