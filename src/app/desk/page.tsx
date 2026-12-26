import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeftRight, CalendarClock, ChartCandlestick, FileSignature, Gauge, Stamp, TriangleAlert, type LucideIcon } from "lucide-react";
import { PageHeader, Panel, Question } from "@/components/consulting/core";
import { Exhibit, MoreEvidence } from "@/components/consulting/Exhibit";
import { KpiStrip } from "@/components/consulting/KpiStrip";
import { DeskCash, DeskExplain, DeskHolding, DeskLifecycle, DeskRisk } from "@/components/pages/Desk";
import { atRisk, BOOK, deskPrice, holding, owed, valueAtRisk } from "@/lib/desk";
import { PRODUCTS } from "@/lib/data";
import { DEFAULT_SCENARIO } from "@/lib/model";

export const metadata: Metadata = { title: "Carbon Desk", description: "CBAM certificates owed by an example Indian steel mill, the price risk before and after a hedge, the 2027 quarter-end holding rule, and a contract clause that says who pays." };

const n0 = (n: number) => Math.round(n).toLocaleString("en-GB");
const em = (n: number) => `€${(n / 1e6).toFixed(1)}m`;
const A = ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href} className="text-s1i underline underline-offset-2">{children}</a>;

export default function Desk() {
  const p27 = deskPrice(2027), gap = (holding("force") - holding("agreed")) * p27;
  const perT = owed(2027, 1), share = DEFAULT_SCENARIO.passThrough;
  const tools: [LucideIcon, string, string, string, string][] = [
    [FileSignature, "Contract clause", "Mill and importer", "Moves the price risk to whoever the clause names. It needs no bank.", "The other side must agree, and must be able to pay."],
    [ArrowLeftRight, "CBAM swap", "Mill or importer, through a bank or broker", "Fixes a certificate price ahead of time and settles in cash against the CBAM price. It follows the certificate most closely.", "Needs a credit line. Traded privately, not on an exchange."],
    [ChartCandlestick, "EU allowance futures", "Mill or importer, through a broker", `Certificates are priced from allowance auctions, so futures follow most of the move. One ICE Endex contract is 1,000 allowances, about ${n0(1000 / perT)} t of this coil in 2027.`, "The two prices can drift apart. Futures end in delivery of allowances, which cannot be surrendered for CBAM, so close or roll them first. One contract is too big for a small exporter."],
    [Stamp, "Buying certificates", "Importer only, from 1 February 2027", "Fixes the price on the day of purchase. Certificates bought to meet the quarter-end rule do this anyway.", "Ties up cash. Certificates cannot be sold or passed to anyone, not even a sister company."],
  ];
  const clause: [string, string][] = [
    ["Import year", "The clause applies by the calendar year in which the goods enter the EU, not the year of the order or the sailing."],
    ["Quantity", "Certificates per tonne = the mill's verified emissions less the free allocation in force for that import year, never below zero."],
    ["Price", "For 2026 imports: the Commission's price for the quarter of import. From 2027: the average of the weekly certificate prices over [the month of import / the agreed buying window]."],
    ["Share", "The seller bears [ ]% of quantity × price, up to a cap of €[ ] a tonne. The buyer bears the rest."],
    ["Data", "The seller delivers verified data by [date]. If verification fails through the seller's fault, the seller pays the extra cost of default values."],
    ["2027 holding", "If the buyer may use the mill's 2026 data for the quarter-end test, the cash saved is shared [ ]%."],
    ["Change of law", "If free allocation, benchmarks or default values change, the formula uses the new figures from the date they apply."],
    ["Currency", "Amounts are in euro. If paid in rupees, use the ECB rate of [date]. The contract says who carries the rupee–euro risk until then."],
  ];
  return (
    <div>
      <PageHeader photo="port" title="Carbon Desk: who carries the price risk, and how to hedge it"
        lede={<>An example mill, not a real company, sends {n0(BOOK.tonnes)} tonnes of coil a year to the EU at {BOOK.intensity} t of verified CO₂. This page teaches the method. It is not financial or legal advice.</>}>
        <KpiStrip items={[
          { icon: Stamp, value: n0(owed(2027)), label: `certificates owed for 2027, about ${em(owed(2027) * p27)}`, tone: "ink" },
          { icon: TriangleAlert, value: em(atRisk(0)), label: "open to the carbon price, 2027 to 2029", tone: "s2" },
          { icon: Gauge, value: em(valueAtRisk(atRisk(0))), label: "10-day value at risk with no hedge", tone: "s2" },
          { icon: CalendarClock, value: em(gap), label: "of buyer cash your data could free, if an agreed rule becomes law", tone: "s3" },
        ]} />
      </PageHeader>
      <div className="grid gap-14">
        <Question id="life" q="What happens to a certificate, and when?" a="Your buyer buys it, holds it, hands it in, and must sell back any extras in time. The dates depend on the year the steel lands.">
          <DeskLifecycle />
          <DeskCash />
          <MoreEvidence label="More evidence: the quarter-end holding rule"><DeskHolding /></MoreEvidence>
        </Question>

        <Question id="risk" q="How much price risk is open?" a={`${em(atRisk(0))} over 2027 to 2029. Move the sliders to see what a hedge does, and whether the rest fits your limit.`}>
          <DeskRisk />
        </Question>

        <Question id="hedge" q="How can a mill hedge?" a="Only the importer can hold certificates. A mill hedges through its contract, a swap or futures.">
        <Exhibit level={3} n={7} title="Four ways to fix the price" subtitle="What each one does, and what it leaves open"
          source={<><A href="https://eurometal.net/cbam-swaps-gain-traction-to-hedge-eu-carbon-price-risks-hartrees-mcleod/">Hartree Partners via Eurometal</A>, March 2026; <A href="https://www.opis.com/resources/energy-market-news-from-opis/asia-climate-summit-eua-volatility-drives-exporters-to-hedge-cbam-exposure/">OPIS</A>, July 2026; <A href="https://www.ice.com/products/197/EUA-Futures">ICE Endex contract</A>; <A href="https://data.consilium.europa.eu/doc/document/ST-16474-2026-INIT/en/pdf">C(2026) 8367</A>, recitals 8 and 15 (adopted, not in force). Hartree sells hedges, so read its view with that in mind.</>}>
          <ul className="divide-y divide-line text-sm">
            {tools.map(([I, t, who, does, leaves]) => (
              <li key={t} className="grid gap-x-6 gap-y-1.5 py-3 first:pt-0 md:grid-cols-[230px_1fr_1fr]">
                <span className="flex gap-3"><I aria-hidden size={24} className="mt-0.5 shrink-0 text-s1i" /><span><span className="font-semibold">{t}</span><span className="block text-xs text-ink-3">{who}</span></span></span>
                <span className="text-ink-2"><span className="block text-xs text-ink-3">What it does</span>{does}</span>
                <span className="text-ink-2"><span className="block text-xs text-ink-3">What it leaves open</span>{leaves}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 max-w-[80ch] text-sm text-ink-2">Certificates are paid for in euro. An Indian mill that takes on part of the cost also carries rupee–euro risk. The clause can say who bears it; a swap or futures in euro will not cover it.</p>
        </Exhibit>
          <MoreEvidence label="More evidence: a contract clause to start from, and how the books treat it">
        <Exhibit level={3} n={8} title="A contract clause to start from" subtitle="A starting point for your own lawyer. The blanks are for the two sides to fill"
          source="Our own design, built from the rules cited on this page. Not legal advice.">
          <dl className="divide-y divide-line text-sm">
            {clause.map(([k, v]) => <div key={k} className="grid gap-x-6 gap-y-1 py-2.5 first:pt-0 sm:grid-cols-[150px_1fr]"><dt className="font-medium">{k}</dt><dd className="max-w-[80ch] text-ink-2">{v}</dd></div>)}
          </dl>
          <p className="mt-4 max-w-[80ch] text-sm text-ink-2">Example: in 2027 the mill owes {perT.toFixed(4)} certificates a tonne. At €{p27.toFixed(2)} and a {share * 100}% share, the seller bears €{(perT * p27 * share).toFixed(0)} a tonne. The {share * 100}% is an assumption. No producer publishes its share.</p>
        </Exhibit>
            <Panel className="p-5 sm:p-6 text-[15px]">
              <h3 className="font-cond text-xl font-semibold">In the buyer&apos;s accounts</h3>
              <p className="mt-2 max-w-[80ch] text-ink-2">Germany&apos;s institute of auditors (IDW) takes the view that, under IFRS, the import itself creates a liability (IAS 37) and its cost goes into inventory (IAS 2). It leaves open how to revalue that liability later, and how to book certificates held. A swap or future is revalued through profit, so the two can move out of step. That last point is our reading; ask your auditor. <A href="https://blogs.pwc.de/de/accounting-and-reporting/article/258280/idw-konkretisiert-die-bilanzierung-im-kontext-von-cbam-nach-hgb-und-ifrs/">PwC Germany&apos;s summary</A>, December 2026.</p>
            </Panel>
          </MoreEvidence>
        </Question>

        <Question id="why" q="Why did the bill move?" a="Split every change into price, tonnes, emissions and free allocation. Then you know which part was yours.">
          <DeskExplain />
        </Question>

        <MoreEvidence label="What this page does not do, and what else is out there">
      <section className="grid gap-x-8 gap-y-6 text-sm text-ink-2 md:grid-cols-2" aria-label="Limits and related work">
        <div>
          <h2 className="font-cond text-lg font-semibold text-ink">What this page does not do</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li>It gives no live prices, no trades and no buy or sell calls.</li>
            <li>It uses the EU benchmark for India&apos;s route, {PRODUCTS.steel.benchmarks[0].value.toFixed(3)}, for the free allocation. A real mill&apos;s figure depends on its own process and could be about 0.1 higher or lower.</li>
            <li>It stops at 2029, the last year with a futures price in our path.</li>
            <li>It treats the price of all three years as moving together, and prices the certificates as if bought today.</li>
          </ul>
        </div>
        <div>
          <h2 className="font-cond text-lg font-semibold text-ink">What else is out there</h2>
          <p className="mt-2">We looked for a public tool that shows a CBAM position, its hedge, its value at risk and both versions of the holding rule together: none found as of 25 December 2026. Parts exist. <A href="https://github.com/jndunlap/quantcbam">quantcbam</A> codes the certificate account and sizes a futures hedge. <A href="https://github.com/Kaustav23/ccts-cbam-carbon-var">Another GitHub project</A> simulates carbon value at risk for Indian companies. <A href="https://sapinsider.org/articles/sap-green-ledger-cbam-certificate-tracking/">SAP Green Ledger</A> tracks certificates against liabilities.</p>
          <p className="mt-3"><Link href="/changes" className="text-s1i underline underline-offset-2">Rules by status</Link> · <Link href="/methodology" className="text-s1i underline underline-offset-2">How the model works</Link> · <Link href="/model" className="text-s1i underline underline-offset-2">Longer-run price risk to 2034</Link></p>
        </div>
      </section>
        </MoreEvidence>
      </div>
    </div>
  );
}
