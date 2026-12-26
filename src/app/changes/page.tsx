import type { Metadata } from "next";
import Link from "next/link";
import { Download } from "lucide-react";
import { PageHeader } from "@/components/consulting/core";
import { Exhibit } from "@/components/consulting/Exhibit";
import MiniWaterfall from "@/components/pages/MiniWaterfall";
import { LawBadge } from "@/components/visual/indicators";
import { bridge } from "@/lib/vintage";
import { facts } from "@/lib/storyline";
import { RULES, STATUS, type Status } from "@/lib/timeline";
import { PRICE_BASIS } from "@/lib/cbam";

export const metadata: Metadata = { title: "What changed", description: "How the headline moved from €14.7bn in October 2026 to this edition, which claims we withdrew, and the state of every CBAM rule that affects Indian steel." };

export default function Changes() {
  const f = facts();
  const { eur, m, bn, bn0, pct } = f.fmt;
  const b = bridge(), bnV = (n: number) => +(n / 1e9).toFixed(2);
  const quota = b.find((s) => s.label === "EU steel quota")!;
  const before: [string, string, string, string][] = [
    ["Headline", "€14.7bn over 2026–34 for five mills", `About ${bn0(f.india.base)} for all Indian steel, range ${bn0(f.india.low)}–${bn0(f.india.high).slice(1)}`, "Official trade data, the EU quota, market prices"],
    ["Who pays", "\"Will cost India's exporters\"", `EU importers owe it; exporters carry about ${bn(f.india.exporters)} if half is passed back`, "The old wording was wrong"],
    ["Coil on default values, 2026", "€278 a tonne", `${eur(f.defaultPerT)} a tonne`, "Average of four quarters, not the third quarter alone"],
    ["Coil with verified data, 2026", "€56 a tonne (Tata Steel)", `About ${eur(f.verifiedPerT)} a tonne (average of five mills)`, "One efficient mill is not the average"],
    ["Second move", "Send the cleanest plants' steel to Europe", "Cut real emissions", `Rerouting is now shown as conditional, at most ${m(f.routing)}`],
    ["Third move", "Hold hydrogen as an option", "Hedge the price and index contracts", "From 2027 the certificate price moves every week"],
    ["Carbon price on exports", "Would keep €1.0bn in India", "Withdrawn: earns no EU credit", "Reg. (EU) 2026/2498, recital 13"],
    ["India's carbon market", "Not recognised by the EU; would keep €49m", `On the EU's list; at most ${m(f.ccts[0])}–${m(f.ccts[1]).slice(1)} over 2027–34`, "Steel targets are still a draft; reported credit prices are lower"],
    ["Green steel", "No disclosing producer meets India's 2.2 t line", "37% of AM/NS India's FY2024-25 output was certified", "The company published it"],
    ["Hydrogen steel", "Build from 2032 above €369", `Break-even at ${eur(f.h2last.price)} in ${f.h2last.year}`, "The old trigger came from a coarse model grid"],
    ["Downstream goods", "About 180 proposed", "417 tariff lines agreed, not adopted", "Deal of 30 November 2026"],
  ];
  const order: Status[] = ["force", "adopted", "agreed", "proposed"];
  return (
    <div className="update-sheet">
      <PageHeader title={`What changed: €14.7bn in October, about ${bn0(f.india.base)} now`}
        lede={<>The first edition came out on 31 October 2026. Since then the EU published new rules, India&apos;s quota began to bite, and we found errors of our own. This page shows each step.</>}>
        <a href="/CBAM-India-what-changed.pdf" download className="btn btn-on-dark print:hidden"><Download aria-hidden size={15} />Two-page PDF (A4)</a>
      </PageHeader>
      <div className="grid gap-6">
        <Exhibit n={1} title="New data added to the bill; the EU quota took off more" so={`New data added €${bnV(b[2].value)}bn. The EU quota removed €${bnV(-quota.value)}bn, and fixing our own error took off €${bnV(-b[1].value)}bn.`}
          subtitle="CBAM bill on default values, 2026–34, € billion. The two totals do not cover the same steel: October counted five mills, this edition counts every Indian tonne"
          source={`Computed by the model: October's result is frozen in the code and a test checks that the steps add up. Price: ${PRICE_BASIS}.`}
          table={{ columns: ["Step", "€ bn", "Type", "Why"], rows: b.map((s) => [s.label, bnV(s.value), s.cause ?? "Total", s.why ?? ""]) }}>
          <MiniWaterfall steps={b} unit="bn" height={380} />
          <dl className="mt-5 grid gap-3 sm:grid-cols-2 text-sm">
            {b.filter((s) => s.cause).map((s) => (
              <div key={s.label} className="border-t border-line pt-2">
                <dt className="font-medium">{s.label} <span className="ml-1 rounded-md border border-line px-1.5 py-0.5 text-[11px] font-normal text-ink-2">{s.cause}</span></dt>
                <dd className="text-ink-2 mt-1">{s.why}</dd>
              </div>
            ))}
          </dl>
        </Exhibit>

        <Exhibit n={2} title="What we said in October, and what we say now" subtitle="Claims that changed, with the reason">
          <div tabIndex={0} role="region" aria-label="Before and after" className="overflow-x-auto">
            <table className="w-full text-sm min-w-[760px]">
              <thead className="text-left text-xs text-ink-3"><tr>{["", "31 October 2026", "This edition", "Why"].map((h) => <th key={h} className="py-2 pr-4 font-medium">{h || <span className="sr-only">Topic</span>}</th>)}</tr></thead>
              <tbody>{before.map(([k, a, n, w]) => <tr key={k} className="border-t border-line align-top"><th scope="row" className="py-2.5 pr-4 text-left font-medium">{k}</th><td className="py-2.5 pr-4 text-ink-3">{a}</td><td className="py-2.5 pr-4 font-medium">{n}</td><td className="py-2.5 pr-4 text-ink-2">{w}</td></tr>)}</tbody>
            </table>
          </div>
          <p className="text-sm text-ink-2 mt-4 max-w-[85ch]">{`We also took NALCO out of the model: it sold only about 13,000 tonnes of metal outside India in FY26, and we had it sending 60,000 to the EU. The dollar conversion for downstream goods ran the wrong way and understated their cost by about 14%. Producer margins now use the FY26 average exchange rate, and we no longer quote a euro total for verified data, because ${pct(f.india.unmeasured)} of the bill comes from products with no published measured emissions.`}</p>
        </Exhibit>

        <Exhibit n={3} title={`${RULES.filter((r) => r.status === "force").length} rules bind today; ${RULES.filter((r) => r.status === "agreed").length} more are agreed but not adopted`} so="One of the agreed rules, on resource shuffling, could undo our first move, verify. Watch the vote in Parliament."
          subtitle="Every rule that affects Indian steel in the EU, by how final it is"
          source="Official Journal and Council register texts, read in December 2026; each act links to its source. Sorted by status."
          table={{ columns: ["Status", "Rule", "Act", "What it means"], rows: order.flatMap((st) => RULES.filter((r) => r.status === st).map((r) => [STATUS[st], r.rule, r.act, r.means])) }}>
          <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-ink-2 mb-4">
            <li className="inline-flex items-center gap-1.5"><LawBadge status="force" />binding, or binding from the date given</li>
            <li className="inline-flex items-center gap-1.5"><LawBadge status="adopted" />signed off, still open to objection</li>
            <li className="inline-flex items-center gap-1.5"><LawBadge status="agreed" />negotiators or governments agreed; no final vote</li>
            <li className="inline-flex items-center gap-1.5"><LawBadge status="proposed" />a draft</li>
          </ul>
          <ul className="divide-y divide-line">
            {order.flatMap((st) => RULES.filter((r) => r.status === st)).map((r) => (
              <li key={r.rule} className="grid gap-x-6 gap-y-1 py-3 first:pt-0 md:grid-cols-[150px_minmax(0,280px)_1fr] text-sm">
                <span><LawBadge status={r.status} /></span>
                <span><span className="font-medium">{r.rule}</span><a href={r.url} className="block text-xs text-s1i underline underline-offset-2">{r.act}</a></span>
                <span className="text-ink-2">{r.means}</span>
              </li>
            ))}
          </ul>
        </Exhibit>
      </div>
      <p className="mt-8 text-sm text-ink-2">The October board deck (9 November 2026) and its numbers are kept as a dated edition and are partly out of date. <span className="print:hidden"><Link href="/methodology" className="text-s1i underline underline-offset-2">How the model works</Link> · <Link href="/roadmap#risks" className="text-s1i underline underline-offset-2">Risks to the plan</Link></span><span className="hidden print:inline">Live version: cbam-india.vercel.app/changes. Prepared by Shreshtha and DogInfantry. Not investment advice.</span></p>
    </div>
  );
}
