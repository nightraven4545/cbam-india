import type { Metadata } from "next";
import { Ban, Landmark, Ship, Users } from "lucide-react";
import { CarbonPrice, MsmeCalc, Radar } from "@/components/PolicyLab";
import { PageHeader } from "@/components/consulting/core";
import { KpiStrip } from "@/components/consulting/KpiStrip";
import { Takeaway, Toc } from "@/components/consulting/ApproachParts";
import { facts } from "@/lib/storyline";
import { clusterExposure, downstreamCostPerUnit, downstreamRows } from "@/lib/policy";
import { PRODUCTS } from "@/lib/data";
import { DEFAULT_SCENARIO as S } from "@/lib/model";
import { cbamFactor, defaultMarkup, priceIn } from "@/lib/cbam";

export const metadata: Metadata = { title: "Policy & MSMEs", description: "What the EU would credit from an Indian carbon price, which engineering exports CBAM touches, MSME cluster exposure and a per-unit calculator." };

const TOC = [
  { id: "art9", label: "Carbon price designs" }, { id: "downstream", label: "Downstream radar" }, { id: "msme", label: "MSME calculator" },
];

export default function Policy() {
  const f = facts();
  const { m, bn } = f.fmt;
  const cl = clusterExposure(downstreamRows(2026, false)); // in-scope headings only (2026, no extension)
  const y = 2028, P = priceIn(y, S.basePrice, S.growth), F = cbamFactor(y), B = PRODUCTS.steel.benchmarks[0].value;
  const unitD = downstreamCostPerUnit(2.5, 0.9, Math.max(0, PRODUCTS.steel.defaultValue.value * (1 + defaultMarkup(y)) - F * B), P);
  const unitV = downstreamCostPerUnit(2.5, 0.9, Math.max(0, 2.4 - F * B), P);

  return (
    <div>
      <PageHeader title="An export levy would earn India no CBAM credit; its carbon market could earn a little, once steel is in it"
        lede="Since 16 November 2026 the EU has rules for crediting carbon prices paid abroad. This page compares three Indian designs under those rules, then shows which engineering exports and clusters CBAM touches and what it costs a small exporter per unit." >
      <KpiStrip items={[
          { icon: Ban, value: "€0", label: "EU credit for a levy charged only on exports", tone: "s2" },
          { icon: Landmark, value: `${m(f.ccts[0])}–${m(f.ccts[1]).slice(1)}`, label: "most CCTS could earn over 2027–34, at a reported US$5–10 a credit", tone: "s1" },
          { icon: Ship, value: `€${f.dsIn.toFixed(1)}bn`, label: `of engineering goods already in CBAM; headings worth up to €${f.dsAgreed.toFixed(1)}bn join in 2028 if the deal is adopted`, tone: "ink" },
          { icon: Users, value: `€${unitD.toFixed(2)}`, label: `CBAM on a 2.5 kg steel part on default values in 2028 (€${unitV.toFixed(2)} verified)`, tone: "s3" },
        ]} />
      </PageHeader>

      <div className="xl:grid xl:grid-cols-[1fr_200px] xl:gap-10">
        <div className="grid gap-6 min-w-0">
          <section id="art9" className="grid gap-4 scroll-mt-20">
            <Takeaway>{`In October we recommended a carbon price on exports. The EU's rules now give it no credit, so we withdraw that. A €20 price on all steel would qualify, but it would cost Indian industry about ${bn(f.allOutput.paid)} a year for about ${bn(f.allOutput.credited)} of credit.`}</Takeaway>
            <CarbonPrice />
            <p className="text-sm text-ink-2 max-w-[85ch]">China, South Korea, Türkiye and others are on the same EU list, so being listed gives India no edge. Goods declared on default values can use only a default carbon price set by the Commission, and none exists for India yet.</p>
          </section>

          <section id="downstream" className="grid gap-4 scroll-mt-20">
            <Takeaway>{`CBAM is not only a steel-mill problem. Fasteners, tubes and structures from ${cl.slice(0, 3).map((c) => c.cluster).join(", ")} are in scope today. Vehicle parts, castings and transformers follow in 2028 if Parliament adopts the agreed text.`}</Takeaway>
            <Radar />
          </section>

          <section id="msme" className="grid gap-4 scroll-mt-20">
            <MsmeCalc />
            <p className="text-sm text-ink-2 max-w-[85ch]">Press reports describe a government scheme that refunds up to 75% of testing and certification costs, capped at ₹25 lakh a year per exporter. We found no official notice that it covers CBAM verification, so check before you count on it.</p>
          </section>
        </div>
        <Toc items={TOC} />
      </div>
    </div>
  );
}
