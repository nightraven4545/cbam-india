// CBAM rules and dates, shared by the rule tracker, the ESG timeline and the roadmap Gantt.
// force: binding now (or from the stated date) · adopted: signed off, still open to objection · agreed: negotiators agreed, no final vote · proposed: a draft
export type Status = "force" | "adopted" | "agreed" | "proposed";
export const STATUS: Record<Status, string> = { force: "In force", adopted: "Adopted, not in force", agreed: "Agreed, not adopted", proposed: "Proposed" };

export const CBAM_EVENTS: { when: string; year: number; t: string; status: Status }[] = [
  { when: "Oct 2023", year: 2023, t: "Reporting-only phase starts", status: "force" },
  { when: "Jan 2026", year: 2026, t: "CBAM is owed on every import; defaults +10%", status: "force" },
  { when: "Jul 2026", year: 2026, t: "New steel quotas: 50% duty above 1.94 Mt from India", status: "force" },
  { when: "Jan 2027", year: 2027, t: "Norway and Iceland join CBAM", status: "force" },
  { when: "Feb 2027", year: 2027, t: "Certificate sales open; weekly prices; defaults +20%", status: "force" },
  { when: "Sep 2027", year: 2027, t: "First declaration and surrender, for 2026 imports", status: "force" },
  { when: "Nov 2027", year: 2027, t: "Unused certificates for 2026 imports are cancelled, unpaid", status: "force" },
  { when: "2028", year: 2028, t: "Default mark-up reaches 30%", status: "force" },
  { when: "2028", year: 2028, t: "CBAM extends to 417 more tariff lines", status: "agreed" },
  { when: "2028", year: 2028, t: "COM(2026) 616: 15% of phased-out free allocation returned", status: "proposed" },
  { when: "2030", year: 2030, t: "Free allocation 77.5% → 51.5%: the step for verified goods", status: "force" },
  { when: "2034", year: 2034, t: "Free allocation reaches 0%", status: "force" },
  { when: "2038", year: 2038, t: "End of phase-out under the proposal", status: "proposed" },
];

const OJ = (n: string) => `https://eur-lex.europa.eu/eli/reg_impl/${n}/oj`;
export interface Rule { rule: string; act: string; url: string; status: Status; means: string }
export const RULES: Rule[] = [
  { rule: "India's default values", act: "Implementing Reg. (EU) 2026/1740", url: OJ("2026/1740"), status: "force", means: "4.28 t CO₂ per tonne of hot-rolled coil, plus 10% in 2026, 20% in 2027 and 30% from 2028." },
  { rule: "Credit for carbon prices paid abroad", act: "Implementing Reg. (EU) 2026/2498", url: OJ("2026/2498"), status: "force", means: "India's CCTS is on the list of schemes. A price charged only on exports earns nothing (recital 13). Goods on default values can use only a Commission default price, and India has none yet." },
  { rule: "Steel quota without an end date", act: "Implementing Reg. (EU) 2026/2819", url: OJ("2026/2819"), status: "force", means: "From 1 January 2027 India keeps 1,943,527 t a year, with a 50% duty above it. The EU can move its total quota between 14.4 and 22.2 Mt." },
  { rule: "Mill certificate for melt and pour", act: "Implementing Reg. (EU) 2026/1963", url: OJ("2026/1963"), status: "force", means: "Since 1 October 2026 every steel import needs a certificate showing where the steel was melted and poured." },
  { rule: "Anti-dumping duty on cold-rolled steel", act: "Implementing Reg. (EU) 2026/2547", url: OJ("2026/2547"), status: "force", means: "9.5% on cold-rolled flat steel from India since November 2026, on top of CBAM." },
  { rule: "Certificates: sales, 50% holding, first surrender", act: "Reg. (EU) 2023/956 as amended", url: "https://eur-lex.europa.eu/eli/reg/2023/956/oj", status: "force", means: "Sales open on 1 February 2027. From 2027 importers must hold half of the year's certificates at each quarter-end. The first surrender is due on 30 September 2027. Extras can be sold back by 31 October; on 1 November 2027 the EU cancels what is left for 2026 imports without paying." },
  { rule: "Importers need EU approval", act: "Reg. (EU) 2023/956, Arts. 4 and 5", url: "https://eur-lex.europa.eu/eli/reg/2023/956/oj", status: "force", means: "Only an authorised CBAM declarant may bring in more than 50 tonnes a year. Ask your buyer for its authorisation before you ship." },
  { rule: "Norway and Iceland join", act: "EEA Joint Committee Decision 283/2026", url: "https://taxation-customs.ec.europa.eu/news/extension-cbam-iceland-and-norway-2026-11-18_en", status: "force", means: "From 1 January 2027 steel sold to Norway or Iceland pays CBAM too, and counts towards the same 50 tonnes." },
  { rule: "Free allocation in full to 2030", act: "Implementing Decision (EU) 2026/1862", url: "https://eur-lex.europa.eu/eli/dec_impl/2026/1862/oj", status: "force", means: "The EU's correction factor is 100% for 2026–30, so it does not raise the bill." },
  { rule: "How certificates are sold and bought back", act: "Delegated Reg. C(2026) 8367", url: "https://data.consilium.europa.eu/doc/document/ST-16474-2026-INIT/en/pdf", status: "adopted", means: "€0.05 fee per certificate. Parliament and Council can object until about 26 January 2027." },
  { rule: "417 more tariff lines, and a rule against resource shuffling", act: "Council doc. 16912/26 (COM(2025) 989)", url: "https://data.consilium.europa.eu/doc/document/ST-16912-2026-INIT/en/pdf", status: "agreed", means: "Agreed on 30 November 2026; the Parliament vote is expected in April 2027. Vehicle parts, castings and transformers join from 2028. Sending only cleaner output to the EU could cost exporters the right to use verified data. Importers could use measured 2026 emissions for the 2027 certificate test." },
  { rule: "India–EU trade agreement", act: "Signed 16 December 2026", url: "https://ec.europa.eu/commission/presscorner/detail/en/ip_26_2838", status: "agreed", means: "No CBAM exemption. India gets equal treatment and talks on carbon-price credit and verifier recognition. It still needs the European Parliament's consent." },
  { rule: "Higher EU benchmarks for heat and fuel", act: "2026/0211(COD)", url: "https://oeil.europarl.europa.eu/oeil/en/procedure-file?reference=2026/0211(COD)", status: "agreed", means: "Parliament backed it on 15 December 2026. It could raise the benchmarks for rolled, coated and tubular steel and lower the bill." },
  { rule: "Slower loss of free allocation", act: "COM(2026) 616", url: "https://cbamguide.com/news/2026-07-17-eu-ets-phase-5-revision-slows-cbam-phase-in/", status: "proposed", means: "Would hand back 15% of the allocation lost since 2028 and end the phase-out in 2038. Ministers did not agree in December 2026." },
  { rule: "India's CCTS targets for steel", act: "Draft G.S.R. 517(E), 26 June 2026", url: "https://moef.gov.in/storage/tender/1783408897.pdf", status: "proposed", means: "Targets for 255 steel plants, an average cut of 5.6%. Until they are final, no Indian steel plant has a carbon price to credit." },
];
