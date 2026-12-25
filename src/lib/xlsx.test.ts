import { describe, expect, it } from "vitest";
import ExcelJS from "exceljs";
import { buildWorkbook } from "./xlsx";
import { PRODUCERS } from "./data";
import { DEFAULT_SCENARIO as S, cumulativeExposure } from "./model";

// Recalculates the workbook from its inputs, the way Excel does. Handles what the model uses: refs, + − * / ^, comparisons, MAX, IF, SUM.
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
      .replace(/(?:(\w+)!)?\b([A-J]\d+)\b/g, (_, sh, ref) => `get("${sh ?? sheet}","${ref}")`)
      .replace(/\bMAX\(/g, "Math.max(").replace(/\bIF\(/g, "iff(").replace(/\^/g, "**").replace(/(?<![<>=!])=(?!=)/g, "===");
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
    expect(wb.worksheets.map((w) => w.name)).toEqual(["Read me", "Inputs", "Rules", "Calc", "Outputs"]);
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
});
