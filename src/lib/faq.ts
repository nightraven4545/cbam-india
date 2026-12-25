// Answer-first FAQ for readers, search engines and AI assistants. Headline numbers are computed from the engine.
import { facts } from "./storyline";
import { mekko } from "./exhibits";
import { PRODUCTS } from "./data";
import { ESG, TAXONOMY } from "./esg";

export interface QA { q: string; a: string }
export function faq(): QA[] {
  const f = facts();
  const { eur, m, bn, bn0, pct } = f.fmt;
  const mk = mekko(2030), of = (flag: string) => mk.find((c) => c.flag === flag)!;
  const above = ESG.filter((p) => p.intensity !== null && p.id !== "amns");
  return [
    { q: "How much will EU CBAM cost on Indian steel?",
      a: `About ${bn0(f.india.base)} over 2026–2034 if every tonne stays on EU default values and shipments stay inside the EU quota. Our tests run from ${bn0(f.india.low)} to ${bn0(f.india.high)}. It is a ceiling, not a forecast: from 2029 the charge passes €400 a tonne, and much of this trade would stop. EU importers owe the bill by law. If half of it comes back through lower prices, which is an assumption nobody has published evidence for, Indian exporters carry about ${bn(f.india.exporters)}.` },
    { q: "What is India's CBAM default value for hot-rolled steel?",
      a: `${PRODUCTS.steel.defaultValue.value} tCO₂ per tonne for CN 7208, 7209 and 7210, set by Implementing Regulation (EU) 2026/1740, plus a mark-up of 10% in 2026, 20% in 2027 and 30% from 2028. We estimate the five largest Indian mills at 1.9 to 2.7 t of direct emissions, so default values overcharge all of them.` },
    { q: "Is verified emissions data worth it for Indian exporters?",
      a: `Yes. In 2026 a tonne of Indian hot-rolled coil costs ${eur(f.defaultPerT)} in CBAM on default values and about ${eur(f.verifiedPerT)} with verified data, averaged over the five largest mills. Over 2026–34 verified data removes about ${pct(f.verifyShare)} of the cost per tonne. The first verified declarations are due by 30 September 2027.` },
    { q: "How does India compare with Korea and Türkiye under CBAM?",
      a: `With verified data in 2030 we estimate about ${eur(of("IN").verified!)}/t for India, ${eur(of("KR").verified!)}/t for South Korea and ${eur(of("TR").verified!)}/t for Türkiye. On default values India pays ${eur(of("IN").penalty!)}/t more, the largest jump of the three. Türkiye wins even against verified Indian coil at today's certificate price.` },
    { q: "How much Indian steel can enter the EU without the 50% duty?",
      a: `1.94 million tonnes a year, split by product, under Implementing Regulation (EU) 2026/2819 from 1 January 2027. The old quota was 2.79 million tonnes. India can also draw on a quota shared with other trade partners, but that pool shrinks in 2027. Ingots, slabs, fasteners and structures pay CBAM without counting against the quota.` },
    { q: "Do renewables reduce CBAM on Indian steel and aluminium?",
      a: "Not today. Iron, steel and aluminium are charged on direct emissions only (Annex II of Regulation (EU) 2023/956), so a renewable power contract cuts the real footprint but not the CBAM bill. Cement is different: its indirect emissions are charged, so renewables and waste-heat recovery reduce cement CBAM." },
    { q: "Can India keep CBAM revenue at home through its carbon market?",
      a: `Not yet for steel. Since 16 November 2026 the EU lists India's Carbon Credit Trading Scheme (CCTS) as a scheme it can credit, but the steel targets are still a draft and no credit has traded, so the deduction is zero today. A levy charged only on exports earns no credit at all (Implementing Regulation (EU) 2026/2498, recital 13). At a reported US$5–10 a credit, CCTS could offset at most ${m(f.ccts[0])}–${m(f.ccts[1]).slice(1)} over 2027–34. A €20/t price on all covered steel output would cost Indian industry about ${bn(f.allOutput.paid)} a year, against about ${bn(f.allOutput.credited)} the EU would credit.` },
    { q: "Which Indian MSME exports are already covered by CBAM?",
      a: `Screws, bolts and nuts, tubes and pipes, structures and other articles of iron, steel and aluminium are already in scope: about €${f.dsIn.toFixed(1)}bn of EU imports from India in 2025. From 1 January 2028 CBAM would extend to 417 more tariff lines. That was agreed on 30 November 2026 but is not yet law. The headings it touches were worth up to €${f.dsAgreed.toFixed(1)}bn in 2025, mainly vehicle parts, transmission shafts, transformers and castings.` },
    { q: "Does any Indian steelmaker make certified green steel?",
      a: `Yes. AM/NS India reports that 37% of its FY2024-25 output was certified green, with four stars for hot-rolled and three for cold-rolled steel. India's Green Steel Taxonomy sets the line at ${TAXONOMY.green} tCO₂e per tonne of finished steel. The company averages reported by ${above.map((p) => `${p.name} (${p.intensity!.toFixed(2)})`).join(", ")} are above that line, per tonne of crude steel.` },
  ];
}
