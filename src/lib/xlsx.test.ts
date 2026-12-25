import { describe, expect, it } from "vitest";
import ExcelJS from "exceljs";
import { buildWorkbook } from "./xlsx";
import { PRODUCERS } from "./data";
import { DEFAULT_SCENARIO as S, cumulativeExposure } from "./model";
import { LINES, billByYear, indiaBill } from "./india";
import { atRisk, holding, owed, position, valueAtRisk } from "./desk";
import { priceIn } from "./cbam";

// Recalculates the workbook from its inputs, the way Excel does. Handles what the model uses: refs, + − * / ^, comparisons, MAX, MIN, IF, SUM.
function calculator(wb: ExcelJS.Workbook) {
  const memo = new Map<string, number>();
  const get = (sheet: string, ref: string): number => {
    const key = `${sheet}!${ref}`;
    if (!memo.has(key)) {
      const v = wb.getWorksheet(sheet)!.getCell(ref).value as number | { formula: string };
      memo.set(key, typeof v === "object" && v ? evaluate(sheet, v.formula) : Number(v));
    }
    return memo.get(key)!;
  };
  const evaluate = (sheet: string, formula: string): number => {
    const js = formula.replace(/\$/g, "")
      .replace(/SUM\((?:(\w+)!)?([A-Z]+)(\d+):([A-Z]+)(\d+)\)/g, (_, sh, c1, r1, c2, r2) => {
        const cells: string[] = [];
        for (let c = c1.charCodeAt(0); c <= c2.charCodeAt(0); c++) for (let r = +r1; r <= +r2; r++) cells.push(`${sh ?? sheet}!${String.fromCharCode(c)}${r}`);
        return `(${cells.join("+")})`;
      })
      .replace(/(?:(\w+)!)?\b([A-Z]\d+)\b/g, (_, sh, ref) => `get("${sh ?? sheet}","${ref}")`)
      .replace(/\bMAX\(/g, "Math.max(").replace(/\bMIN\(/g, "Math.min(").replace(/\bIF\(/g, "iff(").replace(/\^/g, "**").replace(/(?<![<>=!])=(?!=)/g, "===");
    return new Function("get", "iff", `return ${js}`)(get, (c: boolean, a: number, b: number) => (c ? a : b)) as number;
  };
  return get;
}

describe("Excel model", () => {
  const load = async () => {
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load((await (await buildWorkbook()).xlsx.writeBuffer()) as ArrayBuffer);
    return wb;
  };
  it("recalculating every formula gives the engine's results for every producer", async () => {
    const wb = await load();
    expect(wb.worksheets.map((w) => w.name)).toEqual(["Read me", "Inputs", "Rules", "Calc", "Outputs", "India", "Desk"]);
    const get = calculator(wb);
    PRODUCERS.forEach((p, i) => {
      expect(get("Outputs", `B${i + 2}`) * 1e6, `${p.name} verified`).toBeCloseTo(cumulativeExposure(p, S, "actual"), 0);
      expect(get("Outputs", `C${i + 2}`) * 1e6, `${p.name} defaults`).toBeCloseTo(cumulativeExposure(p, S, "default"), 0);
      expect(get("Outputs", `B${i + 2}`)).toBeCloseTo((wb.getWorksheet("Outputs")!.getCell(`B${i + 2}`).value as { result: number }).result, 6);
    });
  });
  it("changing the inputs moves the workbook exactly like the engine: price, growth, pass-through and the proposal switch", async () => {
    const wb = await load(), inp = wb.getWorksheet("Inputs")!, s = { ...S, basePrice: 95, growth: 0.06, passThrough: 0.8, regime: "proposal" as const };
    inp.getCell("B2").value = 95; inp.getCell("B3").value = 0.06; inp.getCell("B4").value = 0.8; inp.getCell("B5").value = 1;
    const get = calculator(wb);
    PRODUCERS.forEach((p, i) => {
      expect(get("Outputs", `B${i + 2}`) * 1e6, p.name).toBeCloseTo(cumulativeExposure(p, s, "actual"), 0);
      expect(get("Outputs", `C${i + 2}`) * 1e6, p.name).toBeCloseTo(cumulativeExposure(p, s, "default"), 0);
    });
  });
  // India sheet: header row 1, price row 2, factor row 3, products from row 4, total below. Years in H to P.
  const total = 4 + LINES.length;
  it("the India sheet recalculates to the headline bill, year by year", async () => {
    const wb = await load(), get = calculator(wb);
    billByYear().forEach((r, k) => expect(get("India", `${String.fromCharCode(72 + k)}${total}`) * 1e6, String(r.year)).toBeCloseTo(r.total, 0));
    expect(get("India", `Q${total}`) * 1e6).toBeCloseTo(indiaBill(), 0);
    expect((wb.getWorksheet("India")!.getCell(`Q${total}`).value as { result: number }).result * 1e6).toBeCloseTo(indiaBill(), 0);
  });
  it("the India sheet follows the price on the Inputs sheet", async () => {
    const wb = await load();
    wb.getWorksheet("Inputs")!.getCell("B2").value = 95;
    expect(calculator(wb)("India", `Q${total}`) * 1e6).toBeCloseTo(indiaBill({ price: (y) => priceIn(y, 95, S.growth) }), 0);
  });
  it("the Desk sheet recalculates to the Carbon Desk page", async () => {
    const wb = await load(), get = calculator(wb), rows = position(0.5);
    rows.forEach((r, k) => {
      const c = String.fromCharCode(66 + k);
      expect(get("Desk", `${c}9`)).toBeCloseTo(r.owed, 4);
      expect(get("Desk", `${c}10`)).toBeCloseTo(r.hedged, 4);
      expect(get("Desk", `${c}11`)).toBeCloseTo(r.open, 4);
    });
    expect(get("Desk", "B14") * 1e6).toBeCloseTo(atRisk(0.5), 0);
    expect(get("Desk", "B15") * 1e6).toBeCloseTo(valueAtRisk(atRisk(0.5)), 0);
    [0.25, 0.5, 0.75, 1].forEach((q, k) => {
      const c = String.fromCharCode(66 + k);
      expect(get("Desk", `${c}19`)).toBeCloseTo(holding("force", q * 1e5), 4);
      expect(get("Desk", `${c}20`)).toBeCloseTo(holding("agreed", q * 1e5), 4);
      expect(get("Desk", `${c}21`)).toBeCloseTo(owed(2027, q * 1e5), 4);
    });
  });
  it("keeps hedge cover between 0 and 100% on the Desk sheet, like the website", async () => {
    for (const [cover, open] of [[1.5, 0], [-1, owed(2027)]]) {
      const wb = await load();
      wb.getWorksheet("Desk")!.getCell("B4").value = cover;
      expect(calculator(wb)("Desk", "C11")).toBeCloseTo(open, 6);
    }
  });
  it("a full hedge on the Desk sheet leaves nothing at risk", async () => {
    const wb = await load();
    wb.getWorksheet("Desk")!.getCell("B4").value = 1;
    expect(calculator(wb)("Desk", "B15")).toBeCloseTo(0, 9);
  });
});
