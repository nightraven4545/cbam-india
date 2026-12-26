import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { faq } from "./faq";
import { facts } from "./storyline";
import { bridge } from "./vintage";
import { atRisk, cashCalendar, deskPrice, holding, owed, valueAtRisk } from "./desk";

// The README quotes engine outputs; this keeps it honest when data or rules change.
describe("README", () => {
  const readme = readFileSync(join(__dirname, "../../README.md"), "utf8");
  it("carries every quick answer verbatim", () => {
    for (const x of faq()) { expect(readme).toContain(`### ${x.q}`); expect(readme).toContain(x.a); }
  });
  it("quotes the current headline numbers", () => {
    const f = facts(); const { eur, bn, bn0, pct } = f.fmt;
    for (const s of [`about ${bn0(f.india.base)}`, `${bn0(f.india.low)} to ${bn0(f.india.high)}`, bn(f.india.exporters), `**${eur(f.defaultPerT)}**`, `**${eur(f.verifiedPerT)}**`, pct(f.verifyShare),
      `${eur(f.vas.onDefaults)} to ${eur(f.vas.residual)}`]) {
      expect(readme, s).toContain(s);
    }
  });
  it("shows the same what-changed bridge as the site", () => {
    for (const s of bridge()) {
      const v = Math.abs(s.value / 1e9).toFixed(2);
      expect(readme, s.label).toContain(`| ${s.label} | ${s.total ? v : (s.value < 0 ? "−" : "+") + v} |`);
    }
  });
  it("quotes the Carbon Desk numbers", () => {
    const n0 = (n: number) => Math.round(n).toLocaleString("en-GB"), em = (n: number) => `€${(n / 1e6).toFixed(1)}m`;
    const gap = holding("force") - holding("agreed");
    for (const s of [`${n0(owed(2027))} certificates`, em(atRisk(0)), em(valueAtRisk(atRisk(0))), n0(gap), em(gap * deskPrice(2027)), `${em(cashCalendar("force").reduce((s, r) => s + r.cost26 + r.cost27, 0))} in cash`]) expect(readme, s).toContain(s);
  });
  it("links only to files that exist in the repository", () => {
    for (const [, f] of readme.matchAll(/(?:\]\(|src=")(docs\/[^)"#]+|CITATION\.cff)/g)) expect(existsSync(join(__dirname, "../..", f)), f).toBe(true);
  });
});
