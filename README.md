<div align="center">

# CBAM India

### What Europe's carbon border costs Indian steel, aluminium and cement, and what to do about it

An engagement-style analysis and interactive model of the **EU Carbon Border Adjustment Mechanism (CBAM)** for Indian exporters, built like a consulting deliverable: one question, a tested model of the regulation, and a prioritised roadmap.

[![Live site](https://img.shields.io/badge/Live_site-cbam--india.vercel.app-0b1f36?style=for-the-badge&logo=vercel&logoColor=white)](https://cbam-india.vercel.app)
[![Excel model](https://img.shields.io/badge/Excel_model-download-1d62b5?style=for-the-badge&logo=microsoftexcel&logoColor=white)](https://cbam-india.vercel.app/cbam-india-model.xlsx)
[![One-page PDF](https://img.shields.io/badge/One--page_PDF-download-1d62b5?style=for-the-badge&logo=adobeacrobatreader&logoColor=white)](https://cbam-india.vercel.app/CBAM-India-one-pager.pdf)
[![Data CSV](https://img.shields.io/badge/Data-CSV-1d62b5?style=for-the-badge&logo=googlesheets&logoColor=white)](https://cbam-india.vercel.app/data/india-cbam.csv)

![Next.js 15](https://img.shields.io/badge/Next.js-15-000?logo=nextdotjs) ![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white) [![CI](https://github.com/nightraven4545/cbam-india/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/nightraven4545/cbam-india/actions/workflows/ci.yml) ![Data](https://img.shields.io/badge/sources-graded_A–E-8a96a3)

</div>

> **The answer in one line:** Europe's carbon border could cost about €13bn on Indian steel over 2026–2034 if every tonne stays on EU default values. Our tests run from €12bn to €17bn. EU importers owe it; if half comes back through lower prices, Indian exporters carry about €6.5bn. Verified emissions data removes 65% of the cost per tonne.

<a href="https://cbam-india.vercel.app"><img src="docs/screenshots/home.png" alt="CBAM India summary page: the headline bill on Indian steel, who pays, why it is high and what limits it" width="100%"></a>

## What changed since October 2026

The first edition (31 October 2026) said €14.7bn. The [What changed](https://cbam-india.vercel.app/changes) page explains every step and tracks each CBAM rule by status. It is also a [two-page PDF](https://cbam-india.vercel.app/CBAM-India-what-changed.pdf).

| Step | € bn | Why |
|---|---|---|
| Published 31 October | 14.70 | Five mills, estimated volumes |
| Default route fixed | −0.28 | Our error: default values use India's assigned route, not the mill's own |
| All Indian steel | +2.05 | Official 2025 trade by product replaces the five-mill estimate |
| Carbon price | +0.44 | Four 2026 quarterly prices, then the futures path to 2029 |
| EU steel quota | −3.88 | 50% duty above India's 1.94 Mt quota since July 2026 |
| This edition | 13.03 | |

Two October recommendations are withdrawn. A carbon price charged only on exports earns no EU credit (Implementing Regulation (EU) 2026/2498, recital 13). Sending the cleanest plants' steel to Europe is now shown as conditional, because the agreed CBAM amendment treats it as harmful resource shuffling.

## About

**CBAM India** is an independent, consulting-style analysis of how the EU Carbon Border Adjustment Mechanism affects Indian industry. It is written for four audiences:
- **steel, aluminium and cement exporters** deciding where to invest;
- **EU buyers** pricing CBAM into contracts;
- **Indian policymakers** weighing Article 9 and the Carbon Credit Trading Scheme;
- **ESG and sustainability teams** who need the numbers behind the narrative.

It pairs a tested model of the regulation with exhibits on the bill by product, the EU quota, five mills compared per tonne, an abatement curve, a roadmap with risks, and ESG disclosures.

| | |
|---|---|
| **Authors** | [Shreshtha](https://github.com/nightraven4545) and [DogInfantry](https://github.com/DogInfantry) (equal contributors) |
| **Slide deck** | [`docs/CBAM-India-deck.pdf`](docs/CBAM-India-deck.pdf): 13-slide board and Ministry readout, 9 November 2026 edition, partly superseded |
| **Published** | 31 October 2026; January 2027 edition (Q4 2026 certificate price provisional until 4 January 2027) |
| **Live site** | [cbam-india.vercel.app](https://cbam-india.vercel.app) |
| **Coverage** | Steel (JSW, Tata Steel, AM/NS India, JSPL, SAIL), all Indian steel sold to the EU by product, aluminium (Vedanta, Hindalco), cement (UltraTech, Shree, Dalmia), downstream MSME goods |
| **Regulation** | Regulation (EU) 2023/956; Implementing Regulations (EU) 2025/2620, 2026/1740, 2026/2498 and 2026/2819; the agreed CBAM amendment (Council doc. 16912/26); proposal COM(2026) 616 |
| **Cite** | See [`CITATION.cff`](CITATION.cff), or use GitHub's "Cite this repository" button |

<table>
<tr>
<td width="38%"><a href="https://cbam-india.vercel.app/CBAM-India-one-pager.pdf"><img src="docs/screenshots/one-pager.png" alt="A4 one-page executive summary of the CBAM India analysis"></a></td>
<td><b>The one-page executive summary (A4 PDF)</b><br><br>
The whole story on one page:
<ul>
<li>the bill and its range;</li>
<li>what one tonne pays, before and after verified data;</li>
<li>a red, amber and green scorecard for five exporters;</li>
<li>five moves, and what government and MSMEs can do.</li>
</ul>
Print-ready, with a QR code back to the live model.<br><br>
<a href="https://cbam-india.vercel.app/CBAM-India-one-pager.pdf"><b>Download the PDF →</b></a></td>
</tr>
</table>

## The board deck (9 November 2026 edition, partly superseded)

A 13-slide board and Ministry readout ([PDF, 0.7 MB](https://github.com/nightraven4545/cbam-india/blob/main/docs/CBAM-India-deck.pdf)), kept as a dated edition. Its headline (€14.7bn), its second move (routing) and its third (a carbon price on exports) no longer hold. The table above has the current numbers.

### What changed for Indian steel exports to the EU in 2026?
From 1 July 2026 India's EU steel quota fell from 2.79 Mt to 1.94 Mt a year, with a 50% duty above it on top of CBAM. Implementing Regulation (EU) 2026/2819 carries the same volumes forward from 1 January 2027 with no end date. Indian steel shipped to the EU fell about 20% in April to September 2026, from 1.91 to 1.53 Mt. The India–EU trade agreement, signed on 16 December 2026 and not yet in force, gives no CBAM exemption. Certificate sales open on 1 February 2027, and the first declaration for 2026 imports is due on 30 September 2027.

## Why it matters now

- **CBAM is live.** EU importers have owed CBAM on Indian steel, aluminium and cement since 1 January 2026. They start buying certificates, priced off the EU carbon market, on 1 February 2027.
- **Missing data costs most.** Unverified goods are charged on India's default value of 4.28 tCO₂/t plus a mark-up rising to 30%. In 2026 a tonne of hot-rolled coil costs **€268** on default values and about **€88** with verified data, averaged over the five largest mills.
- **It keeps rising.** On default values the mark-up steps up in 2027 and 2028. With verified data the largest step is 2030, when free allocation drops from 77.5% to 51.5%.

## What the analysis shows

- **[The bill by product](https://cbam-india.vercel.app/#exhibit-1).** It climbs from €1.0bn in 2026 to €1.9bn in 2034 on default values.
- **[India's quota](https://cbam-india.vercel.app/industry#exhibit-1).** Which products the EU quota squeezes, and where CBAM takes the least of the price.
- **[One tonne of coil](https://cbam-india.vercel.app/roadmap#exhibit-1).** Verified data, efficiency, scrap and biochar cut the 2026–34 average from €451 to €120.
- **[Five mills compared](https://cbam-india.vercel.app/industry#exhibit-5).** Only Tata Steel keeps more than a quarter of its margin in 2030, even with verified data.
- **[Three carbon-price designs](https://cbam-india.vercel.app/policy#exhibit-1).** What India would pay at home against what the EU would credit.
- **[Carbon Desk](https://cbam-india.vercel.app/desk).** An example mill sells 100,000 t of coil a year to the EU. It leaves 89,850 certificates to buy for 2027. With no hedge, €27.0m is open to the carbon price over 2027 to 2029, with a 10-day value at risk of €2.7m. An agreed rule change would cut what the importer must hold at the end of 2027 by 104,000 certificates, about €9.0m of cash. In 2027 the EU buyer needs €19.8m in cash, because it pays for 2026 and must hold certificates for 2027 at the same time.
- **[Six risks to the plan](https://cbam-india.vercel.app/roadmap#risks).** The first: the EU can restrict verified data for a product and origin.

<table>
<tr>
<td width="50%"><a href="https://cbam-india.vercel.app/roadmap#exhibit-1"><img src="docs/screenshots/one-tonne.png" alt="Waterfall: CBAM on one tonne of coil falls with verified data, then efficiency, then scrap and biochar"></a></td>
<td width="50%"><a href="https://cbam-india.vercel.app/desk#exhibit-4"><img src="docs/screenshots/desk-hedge.png" alt="Carbon Desk: certificates owed by year, split into price fixed, hedged and open, with a hedge-cover slider"></a></td>
</tr>
<tr>
<td align="center"><sub>One tonne of coil, 2026–34 average</sub></td>
<td align="center"><sub>Carbon Desk: the open position and a hedge slider</sub></td>
</tr>
</table>

<a href="https://cbam-india.vercel.app/desk#exhibit-1"><img src="docs/screenshots/desk-lifecycle.png" alt="Carbon Desk: the six steps in the life of a CBAM certificate, with dates for 2026 and 2027 imports" width="100%"></a>

## What's inside

| Page | The question it answers |
|---|---|
| [**Summary**](https://cbam-india.vercel.app) | What is the answer? The bill, its range, a scorecard, five recommendations and quick answers |
| [**What changed**](https://cbam-india.vercel.app/changes) | How did the number move since October, what did we withdraw, and which rules are final? |
| [**Approach**](https://cbam-india.vercel.app/approach) | How do we take a mill from question to decision? Five steps, the issue tree, eight beliefs tested, data confidence |
| [**Industry**](https://cbam-india.vercel.app/industry) | Which product ships first, how does India compare with Türkiye and South Korea, and which mill can absorb the cost? Ten exhibits under four questions |
| [**Model**](https://cbam-india.vercel.app/model) | What if? Live calculator for 10 producers: driver tree, Monte Carlo risk, delivered cost against Türkiye, China and EU mills, abatement curve, hydrogen option |
| [**Roadmap**](https://cbam-india.vercel.app/roadmap) | What do we do, when, and who owns it? The plan on a page, a 90-day checklist, twelve moves, KPIs and six risks |
| [**Carbon Desk**](https://cbam-india.vercel.app/desk) | How big is the price risk, and who can hedge it? Certificate lifecycle and 2027 cash calendar, position by year, a limit check, hedge value, rupee risk, instruments and a contract clause |
| [**Policy & MSMEs**](https://cbam-india.vercel.app/policy) | What should government do? Carbon-price designs, downstream radar, MSME clusters, per-unit calculator |
| [**ESG & carbon**](https://cbam-india.vercel.app/esg) | How does this look through an ESG lens? Carbon prices, frameworks, disclosures, net-zero paths, greenwashing tests |
| [Deck](https://cbam-india.vercel.app/deck) · [Case study](https://cbam-india.vercel.app/case-study) · [Methodology](https://cbam-india.vercel.app/methodology) · [Sources](https://cbam-india.vercel.app/sources) | Presentation mode, a three-minute write-up, the method with a comparison to other estimates, and every graded source |

## Quick answers

These answers are generated from the model (`src/lib/faq.ts`). A test fails if this README drifts from it.

### How much will EU CBAM cost on Indian steel?
About €13bn over 2026–2034 if every tonne stays on EU default values and shipments stay inside the EU quota. Our tests run from €12bn to €17bn. It is a ceiling, not a forecast: from 2029 the charge passes €400 a tonne, and much of this trade would stop. EU importers owe the bill by law. If half of it comes back through lower prices, which is an assumption nobody has published evidence for, Indian exporters carry about €6.5bn.

### What is India's CBAM default value for hot-rolled steel?
4.28 tCO₂ per tonne for CN 7208, 7209 and 7210, set by Implementing Regulation (EU) 2026/1740, plus a mark-up of 10% in 2026, 20% in 2027 and 30% from 2028. We estimate the five largest Indian mills at 1.9 to 2.7 t of direct emissions, so default values overcharge all of them.

### Is verified emissions data worth it for Indian exporters?
Yes. In 2026 a tonne of Indian hot-rolled coil costs €268 in CBAM on default values and about €88 with verified data, averaged over the five largest mills. Over 2026–34 verified data removes about 65% of the cost per tonne. The first verified declarations are due by 30 September 2027.

### How does India compare with Korea and Türkiye under CBAM?
With verified data in 2030 we estimate about €147/t for India, €124/t for South Korea and €72/t for Türkiye. On default values India pays €318/t more, the largest jump of the three. Türkiye wins even against verified Indian coil at today's certificate price.

### How much Indian steel can enter the EU without the 50% duty?
1.94 million tonnes a year, split by product, under Implementing Regulation (EU) 2026/2819 from 1 January 2027. The old quota was 2.79 million tonnes. India can also draw on a quota shared with other trade partners, but that pool shrinks in 2027. Ingots, slabs, fasteners and structures pay CBAM without counting against the quota.

### Do renewables reduce CBAM on Indian steel and aluminium?
Not today. Iron, steel and aluminium are charged on direct emissions only (Annex II of Regulation (EU) 2023/956), so a renewable power contract cuts the real footprint but not the CBAM bill. Cement is different: its indirect emissions are charged, so renewables and waste-heat recovery reduce cement CBAM.

### Can India keep CBAM revenue at home through its carbon market?
Not yet for steel. Since 16 November 2026 the EU lists India's Carbon Credit Trading Scheme (CCTS) as a scheme it can credit, but the steel targets are still a draft and no credit has traded, so the deduction is zero today. A levy charged only on exports earns no credit at all (Implementing Regulation (EU) 2026/2498, recital 13). At a reported US$5–10 a credit, CCTS could offset at most €15m–30m over 2027–34. A €20/t price on all covered steel output would cost Indian industry about €7.2bn a year, against about €0.1bn the EU would credit.

### Which Indian MSME exports are already covered by CBAM?
Screws, bolts and nuts, tubes and pipes, structures and other articles of iron, steel and aluminium are already in scope: about €1.1bn of EU imports from India in 2025. From 1 January 2028 CBAM would extend to 417 more tariff lines. That was agreed on 30 November 2026 but is not yet law. The headings it touches were worth up to €3.6bn in 2025, mainly vehicle parts, transmission shafts, transformers and castings.

### Does any Indian steelmaker make certified green steel?
Yes. AM/NS India reports that 37% of its FY2024-25 output was certified green, with four stars for hot-rolled and three for cold-rolled steel. India's Green Steel Taxonomy sets the line at 2.2 tCO₂e per tonne of finished steel. The company averages reported by JSW Steel (2.36), Tata Steel (India) (2.45), Jindal Steel (JSPL) (2.68), SAIL (3.00) are above that line, per tonne of crude steel.

## Data and downloads

| File | What is in it |
|---|---|
| [`india-cbam.csv`](https://cbam-india.vercel.app/data/india-cbam.csv) | All Indian steel sold to the EU, 27 products by year, 2026 to 2034: default value, benchmark, price, cost per tonne, tonnes and bill. The rows add up to the headline |
| [Excel model](https://cbam-india.vercel.app/cbam-india-model.xlsx) | Live formulas: ten producers, the India bill by product and the Carbon Desk example. Change the yellow cells |
| [One-page summary](https://cbam-india.vercel.app/CBAM-India-one-pager.pdf) and [What changed](https://cbam-india.vercel.app/CBAM-India-what-changed.pdf) | Print-ready A4 PDFs |

The CSV and the Excel file are built from the model each time the site is built. The volumes come from Eurostat, the default values, benchmarks and quotas from the EU's Official Journal.

## How the model works

```mermaid
flowchart LR
  A["EU law<br>defaults, benchmarks, quotas"] --> E
  B["Eurostat trade<br>8-digit, 2023–25"] --> E
  C["Carbon prices<br>2026 quarters, EEX futures"] --> E
  D["Company filings<br>FY26, graded A–E"] --> E
  E["Engine in src/lib<br>tested against the legal formula"] --> P["Website"]
  E --> X["Excel model"]
  E --> V["CSV data"]
  E --> F["PDFs and quick answers"]
```

```
certificates per tonne = max(0, E − F_t × B)          E = verified or default (+ mark-up) emissions
CBAM € per tonne       = certificates × P − credit for a carbon price paid at home
exporter's hit         = CBAM € per tonne × pass-through × EU volume
```

- **F_t**, the CBAM factor: 97.5% (2026), 95%, 90%, 77.5%, **51.5% (2030)**, 39%, 26.5%, 14%, 0% (2034). The COM(2026) 616 proposal is available as a toggle.
- **B**, the benchmark: 1.370 t for hot-rolled steel on default values (India's assigned route); with verified data, the mill's own route mix of 1.370 (blast furnace), 0.481 (DRI) and 0.072 t (scrap). Values after 2026 are provisional.
- **P**, the certificate price: €79.61 in 2026 (average of four quarters, the fourth provisional), EEX futures to 2029 (€86.6, €89.6, €92.9), then +3% a year.
- **Scope:** steel and aluminium are charged on direct emissions only; cement includes electricity.
- **Testing and traceability:**
  - headline numbers are computed by the model; scores, plan dates and some context figures are typed;
  - unit tests cover the Commission's worked example, the legal €277.60 for every mill, the all-India bill against a separate 8-digit calculation, the October-to-now bridge, a full recalculation of the Excel formulas, the CSV against the headline, the Carbon Desk rules, and this README;
  - every input carries a source and a confidence grade (A–E), listed on [/sources](https://cbam-india.vercel.app/sources).

## Run it locally

```bash
npm install
```

```bash
npm test
```

```bash
npm run dev
```

**Stack:**
- Next.js 15 (App Router, static), React 19, TypeScript, Tailwind CSS v4;
- Recharts plus custom SVG for the consulting exhibits;
- lucide icons and country-flag-icons;
- ExcelJS for the downloadable model;
- Vitest.

**Structure:**
- `src/lib/`: the engine (`cbam.ts` rules and prices, `india.ts` the all-India bill, `model.ts` producers, `vintage.ts` the October edition, `desk.ts` the certificate position, `risk.ts`, `policy.ts`, `options.ts`, `exhibits.ts`, `esg.ts`, `storyline.ts`, `faq.ts`), with tests.
- `src/components/`: exhibits, charts, indicators and the interactive model.
- `src/app/`: one folder per page, plus `sitemap.xml`, `robots.txt` and `llms.txt`.

## For search engines and AI assistants

- [`/llms.txt`](https://cbam-india.vercel.app/llms.txt) gives a plain-text guide to every page and the key answers, generated from the model.
- Structured data on every page: schema.org `WebSite` and `Report`, plus `FAQPage` on the summary.
- Citation metadata is in [`CITATION.cff`](CITATION.cff).
- The [one-page summary](https://cbam-india.vercel.app/CBAM-India-one-pager.pdf) carries the analysis offline.

## Caveats

- The headline is a ceiling: it holds 2025 trade flat and assumes nobody verifies.
- Producer intensities and EU volumes are analyst estimates (grade D). Replace them with verified installation data before relying on any single number.
- Company logos are trademarks of their owners, used for identification only.
- This is not investment advice.

---

<sub>Prepared by <a href="https://github.com/nightraven4545">Shreshtha</a> and <a href="https://github.com/DogInfantry">DogInfantry</a>, 31 October 2026; January 2027 edition. Keywords: CBAM India, EU carbon border adjustment mechanism, CBAM cost calculator, CBAM default values India, Indian steel exports to EU, Tata Steel, JSW Steel, AM/NS India, Jindal Steel, SAIL, Vedanta, Hindalco, aluminium, cement, EU ETS, Article 9, CCTS, green steel taxonomy, EU steel quota India, CBAM board presentation, decarbonisation roadmap.</sub>
