import { PHOTOS } from "@/lib/photos";
import type { Metadata } from "next";
import { PageHeader } from "@/components/consulting/core";
import { LawBadge } from "@/components/visual/indicators";
import { SOURCES } from "@/lib/sources";
import { PRODUCERS } from "@/lib/data";

export const metadata: Metadata = { title: "Sources", description: "Every source behind the CBAM India model, with confidence grades and legal status." };

const GRADE: Record<string, string> = { A: "Verified installation data", B: "Regulation, official price or assured filing", C: "Company disclosure or trade statistics", D: "Analyst estimate or third-party study", E: "EU default value" };

export default function Sources() {
  const grades = ["B", "C", "D"] as const;
  return (
    <div>
      <PageHeader title="Where every number comes from" lede="Graded for confidence. Legal acts carry a badge that says how final they are." />
      {grades.map((g) => (
        <section key={g} className="mb-10" aria-labelledby={`g${g}`}>
          <h2 id={`g${g}`} className="font-cond text-xl font-semibold mb-3">Grade {g}: {GRADE[g]}</h2>
          <div tabIndex={0} role="region" aria-label={`Grade ${g} sources`} className="overflow-x-auto rounded-[10px] border border-line bg-surface">
            <table className="dtable min-w-[720px]">
              <thead><tr><th className="pl-4">Source</th><th>Publisher</th><th>Used for</th><th>Status</th><th>Accessed</th></tr></thead>
              <tbody>
                {SOURCES.filter((s) => s.grade === g).map((s) => (
                  <tr key={s.id}>
                    <td className="pl-4"><a href={s.url} className="text-s1i underline underline-offset-2" target="_blank" rel="noreferrer">{s.title}</a></td>
                    <td className="text-ink-2">{s.publisher}</td>
                    <td className="text-ink-2">{s.usedFor}</td>
                    <td>{s.status ? <LawBadge status={s.status} /> : "–"}</td>
                    <td className="text-ink-3 whitespace-nowrap">{s.accessed}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
      <section aria-labelledby="inputs">
        <h2 id="inputs" className="font-cond text-xl font-semibold mb-3">Producer inputs and their grades</h2>
        <div tabIndex={0} role="region" aria-label="Producer inputs" className="overflow-x-auto rounded-[10px] border border-line bg-surface">
          <table className="dtable min-w-[900px]">
            <thead><tr><th className="pl-4">Producer</th><th>Output</th><th>EU volume</th><th>Direct intensity</th><th>EBITDA €/t</th></tr></thead>
            <tbody>
              {PRODUCERS.map((p) => (
                <tr key={p.id}>
                  <td className="pl-4 font-medium">{p.name}</td>
                  {(["production", "euVolume", "actualDirect", "ebitdaEUR"] as const).map((k) => (
                    <td key={k}><span className="tabular-nums">{p[k].value}</span> <span className="text-[10px] border border-line rounded px-1 text-ink-3">{p[k].confidence}</span><br /><span className="text-xs text-ink-3">{p[k].source}</span></td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section aria-labelledby="photos" className="mt-10">
        <h2 id="photos" className="font-cond text-xl font-semibold mb-3">Photos and logos</h2>
        <p className="text-sm text-ink-2 max-w-[80ch]">The header photos set the scene and do not show any mill named on this site. Free Unsplash licence:{" "}
          {Object.values(PHOTOS).map((p, i, a) => <span key={p.url}><a href={p.url} className="text-s1i underline underline-offset-2">{p.caption.replace("Illustrative photo: ", "")}</a> by {p.by}{i < a.length - 1 ? "; " : ". "}</span>)}
          Company logos are trademarks of their owners and are used for identification only.</p>
      </section>
    </div>
  );
}
