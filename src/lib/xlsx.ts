// Builds the downloadable Excel model. Calculations are live Excel formulas over the Inputs and Rules sheets,
// with cached results from the TypeScript engine so the file opens with numbers before recalculation.
import ExcelJS from "exceljs";
import { PRICE_2026, PRICE_BASIS, YEARS, cbamFactor, defaultMarkup, priceIn } from "./cbam";
import { INDIRECT_IN_LAW, PRODUCERS, PRODUCTS, benchmarkFor } from "./data";
import { atRisk, BOOK, holding, owed, position, STRESS, valueAtRisk } from "./desk";
import { billByYear, indiaBill, LINES, lineCost, lineKt } from "./india";
import { DEFAULT_SCENARIO as S, producerCost } from "./model";
import { DEFAULT_RISK } from "./risk";

const HEAD = { font: { bold: true, color: { argb: "FFFFFFFF" } }, fill: { type: "pattern" as const, pattern: "solid" as const, fgColor: { argb: "FF0E2238" } } };
const INPUT_FILL = { type: "pattern" as const, pattern: "solid" as const, fgColor: { argb: "FFFFF4D6" } };

export async function buildWorkbook(): Promise<ExcelJS.Workbook> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "Shreshtha and DogInfantry";
  wb.created = new Date("2027-01-04");

  const readme = wb.addWorksheet("Read me");
  readme.columns = [{ width: 110 }];
  [
    "CBAM India: EU Carbon Border Adjustment cost per producer (steel, aluminium, cement), January 2027 edition",
    "Live site: https://cbam-india.vercel.app",
    "",
    "Formula per tonne: certificates = MAX(0, E − F_t × B); cost = certificates × P; exporter hit = cost × pass-through.",
    "E = verified direct (+ indirect for cement) intensity, or India default × (1 + mark-up). F_t = CBAM factor.",
    "B = the producer's own route-weighted benchmark with verified data, or India's assigned route on default values.",
    `P = ${PRICE_BASIS}. Changing the 2026 price moves the whole path.`,
    "'Inputs' to 'Outputs': producers one by one. Their EU volumes are our estimates, so use the cost per tonne, not a total.",
    "'India': the headline bill on all Indian steel by product, on default values, from official 2025 trade.",
    "'Desk': an example mill's certificate position, hedge cover, 10-day value at risk and the 2027 quarter-end holding. Not advice.",
    "Yellow cells are editable; every other sheet recalculates.",
    "Grades: B regulation or assured filing · C company disclosure or trade statistics · D estimate · E EU default value. Sources: https://cbam-india.vercel.app/sources",
  ].forEach((t, i) => { readme.getCell(`A${i + 1}`).value = t; });
  readme.getCell("A1").font = { bold: true, size: 14 };

  // Inputs: scenario + producers
  const inp = wb.addWorksheet("Inputs");
  inp.columns = [{ width: 36 }, { width: 12 }, { width: 14 }, { width: 14 }, { width: 14 }, { width: 14 }, { width: 14 }, { width: 14 }, { width: 16 }, { width: 10 }, { width: 70 }];
  inp.getCell("A1").value = "Scenario"; inp.getCell("A1").font = { bold: true };
  const scen: [string, number][] = [["Certificate price 2026 (€/t)", S.basePrice], ["Price growth after 2029 / yr", S.growth], ["Pass-through to exporter", S.passThrough], ["Use COM(2026) 616 proposal (1 = yes)", 0]];
  scen.forEach(([k, v], i) => { inp.getCell(`A${i + 2}`).value = k; const c = inp.getCell(`B${i + 2}`); c.value = v; c.fill = INPUT_FILL; });
  // B2 price, B3 growth, B4 pass-through, B5 proposal switch
  const hdr = ["Producer", "Sector", "EU volume (Mt)", "Direct t/t", "Indirect t/t", "Indirect charged?", "India default t/t", "Own benchmark t/t", "Default-route benchmark t/t", "Grade", "Source (direct intensity)"];
  inp.getRow(6).values = hdr; inp.getRow(6).eachCell((c) => Object.assign(c, HEAD));
  PRODUCERS.forEach((p, i) => {
    const r = 7 + i;
    inp.getRow(r).values = [p.name, p.sector, p.euVolume.value, p.actualDirect.value, p.indirect.value, INDIRECT_IN_LAW[p.sector] ? 1 : 0, PRODUCTS[p.sector].defaultValue.value, +benchmarkFor(p).toFixed(6), PRODUCTS[p.sector].benchmarks[0].value, p.actualDirect.confidence, p.actualDirect.source];
    for (const col of ["C", "D", "E"]) inp.getCell(`${col}${r}`).fill = INPUT_FILL;
  });

  // Rules
  const rules = wb.addWorksheet("Rules");
  rules.columns = [{ width: 30 }, ...YEARS.map(() => ({ width: 10 }))];
  rules.getRow(1).values = ["Year", ...YEARS]; rules.getRow(1).eachCell((c) => Object.assign(c, HEAD));
  rules.getRow(2).values = ["CBAM factor (law)", ...YEARS.map((y) => cbamFactor(y, "law"))];
  rules.getRow(3).values = ["CBAM factor (COM(2026) 616)", ...YEARS.map((y) => +cbamFactor(y, "proposal").toFixed(6))];
  rules.getRow(4).values = ["Default mark-up", ...YEARS.map((y) => defaultMarkup(y))];
  rules.getRow(5).values = ["Price path, multiple of 2026", ...YEARS.map((y) => priceIn(Math.min(y, 2029), PRICE_2026, 0) / PRICE_2026)];
  rules.getCell("A7").value = "Price path: EEX allowance futures at 27 Nov 2026 (ECB staff projections, Dec 2026); growth applies after 2029.";
  rules.getCell("A6").value = "Source: Directive 2003/87/EC Art. 10a(1a); Implementing Reg. (EU) 2025/2621 as replaced by 2026/1740.";

  // Calc: one block per producer, one column per year
  const calc = wb.addWorksheet("Calc");
  calc.columns = [{ width: 34 }, ...YEARS.map(() => ({ width: 11 }))];
  const col = (i: number) => String.fromCharCode(66 + i); // B..J
  let r = 1;
  const cumRows: { name: string; verified: string; def: string }[] = [];
  PRODUCERS.forEach((p, pi) => {
    const ir = 7 + pi; // Inputs row
    calc.getRow(r).values = [p.name, ...YEARS]; calc.getRow(r).eachCell((c) => Object.assign(c, HEAD));
    const rows = { price: r + 1, eVer: r + 2, eDef: r + 3, fV: r + 4, fD: r + 5, certV: r + 6, certD: r + 7, costV: r + 8, costD: r + 9, annV: r + 10, annD: r + 11 };
    const labels: Record<keyof typeof rows, string> = {
      price: "Certificate price €/t", eVer: "E verified t/t", eDef: "E on defaults t/t", fV: "Free allocation t/t, verified", fD: "Free allocation t/t, defaults",
      certV: "Certificates/t verified", certD: "Certificates/t defaults", costV: "CBAM €/t verified", costD: "CBAM €/t defaults",
      annV: "Exporter cost €m verified", annD: "Exporter cost €m defaults",
    };
    YEARS.forEach((y, k) => {
      const c = col(k), rc = `Rules!${c}`;
      const ver = producerCost(p, S, "actual", { year: y }), def = producerCost(p, S, "default", { year: y });
      const set = (row: number, formula: string, result: number) => { calc.getCell(`${c}${row}`).value = { formula, result }; };
      set(rows.price, `Inputs!$B$2*${rc}$5*(1+Inputs!$B$3)^MAX(0,${c}$${r}-2029)`, priceIn(y, S.basePrice, S.growth));
      set(rows.eVer, `Inputs!$D$${ir}+Inputs!$E$${ir}*Inputs!$F$${ir}`, ver.applied);
      set(rows.eDef, `Inputs!$G$${ir}*(1+${rc}$4)${p.sector === "cement" ? "" : `+Inputs!$E$${ir}*Inputs!$F$${ir}`}`, def.applied);
      const factor = `IF(Inputs!$B$5=1,${rc}$3,${rc}$2)`;
      set(rows.fV, `${factor}*Inputs!$H$${ir}`, ver.freeAllocation);
      set(rows.fD, `${factor}*Inputs!$I$${ir}`, def.freeAllocation);
      set(rows.certV, `MAX(0,${c}${rows.eVer}-${c}${rows.fV})`, ver.certificates);
      set(rows.certD, `MAX(0,${c}${rows.eDef}-${c}${rows.fD})`, def.certificates);
      set(rows.costV, `${c}${rows.certV}*${c}${rows.price}`, ver.net);
      set(rows.costD, `${c}${rows.certD}*${c}${rows.price}`, def.net);
      set(rows.annV, `${c}${rows.costV}*Inputs!$B$4*Inputs!$C$${ir}`, ver.net * S.passThrough * p.euVolume.value);
      set(rows.annD, `${c}${rows.costD}*Inputs!$B$4*Inputs!$C$${ir}`, def.net * S.passThrough * p.euVolume.value);
    });
    (Object.keys(rows) as (keyof typeof rows)[]).forEach((k) => { calc.getCell(`A${rows[k]}`).value = labels[k]; });
    for (let rr = rows.price; rr <= rows.annD; rr++) for (let k = 0; k < YEARS.length; k++) calc.getCell(`${col(k)}${rr}`).numFmt = rr >= rows.costV ? "#,##0.0" : "0.000";
    cumRows.push({ name: p.name, verified: `SUM(Calc!B${rows.annV}:J${rows.annV})`, def: `SUM(Calc!B${rows.annD}:J${rows.annD})` });
    r = rows.annD + 2;
  });

  // Outputs
  const out = wb.addWorksheet("Outputs");
  out.columns = [{ width: 26 }, { width: 22 }, { width: 22 }, { width: 22 }];
  out.getRow(1).values = ["Producer", "2026–34 exporter cost €m (verified)", "2026–34 exporter cost €m (defaults)", "Value of verification €m"];
  out.getRow(1).eachCell((c) => Object.assign(c, HEAD));
  cumRows.forEach((x, i) => {
    const p = PRODUCERS[i];
    const v = YEARS.reduce((a, y) => a + producerCost(p, S, "actual", { year: y }).net * S.passThrough * p.euVolume.value, 0);
    const d = YEARS.reduce((a, y) => a + producerCost(p, S, "default", { year: y }).net * S.passThrough * p.euVolume.value, 0);
    out.getRow(i + 2).values = [x.name, { formula: x.verified, result: v }, { formula: x.def, result: d }, { formula: `C${i + 2}-B${i + 2}`, result: d - v }];
    for (const c of ["B", "C", "D"]) out.getCell(`${c}${i + 2}`).numFmt = "#,##0.0";
  });

  // India: the headline bill by product. Row 2 price, row 3 factor, products from row 4, total last.
  const factorOf = (c: string) => `IF(Inputs!$B$5=1,Rules!${c}$3,Rules!${c}$2)`;
  const priceOf = (c: string, y: number) => `Inputs!$B$2*Rules!${c}$5*(1+Inputs!$B$3)^MAX(0,${y}-2029)`;
  const ind = wb.addWorksheet("India"), yc = (k: number) => String.fromCharCode(72 + k); // H..P
  ind.columns = [{ width: 32 }, { width: 24 }, { width: 14 }, { width: 14 }, { width: 14 }, { width: 14 }, { width: 14 }, ...YEARS.map(() => ({ width: 9 })), { width: 12 }];
  ind.getRow(1).values = ["Product (bill in € million)", "HS headings", "India default t/t", "Benchmark 2026–27", "Benchmark 2028+", "2025 trade, kt", "EU quota, kt", ...YEARS, "2026–34"];
  ind.getRow(1).eachCell((c) => Object.assign(c, HEAD));
  ind.getCell("A2").value = "Certificate price €/t"; ind.getCell("A3").value = "CBAM factor";
  const endRow = 4 + LINES.length, bill = billByYear();
  YEARS.forEach((y, k) => {
    ind.getCell(`${yc(k)}2`).value = { formula: priceOf(col(k), y), result: priceIn(y, S.basePrice, S.growth) };
    ind.getCell(`${yc(k)}3`).value = { formula: factorOf(col(k)), result: cbamFactor(y) };
    ind.getCell(`${yc(k)}${endRow}`).value = { formula: `SUM(${yc(k)}4:${yc(k)}${endRow - 1})`, result: bill[k].total / 1e6 };
  });
  LINES.forEach((l, i) => {
    const n = 4 + i, inQuota = l.quota ? `MIN($F${n},$G${n})` : `$F${n}`;
    ind.getRow(n).values = [l.name, l.hs, l.defaultValue, l.bench[0], l.bench[1], l.kt[2], l.quota ? +(l.quota[0] + l.quota[1]).toFixed(1) : null];
    const eurM = YEARS.map((y) => (lineKt(l, y) * lineCost(l, y, priceIn(y, S.basePrice, S.growth))) / 1e3);
    YEARS.forEach((y, k) => {
      const kt = y === 2026 && l.quota ? `($F${n}+${inQuota})/2` : inQuota; // the quota started on 1 July 2026
      ind.getCell(`${yc(k)}${n}`).value = { formula: `${kt}*MAX(0,$C${n}*(1+Rules!${col(k)}$4)-${yc(k)}$3*$${y < 2028 ? "D" : "E"}${n})*${yc(k)}$2/1000`, result: eurM[k] };
    });
    ind.getCell(`Q${n}`).value = { formula: `SUM(H${n}:P${n})`, result: eurM.reduce((a, b) => a + b, 0) };
  });
  ind.getCell(`A${endRow}`).value = "All Indian steel";
  ind.getCell(`Q${endRow}`).value = { formula: `SUM(H${endRow}:P${endRow})`, result: indiaBill() / 1e6 };
  ind.getRow(endRow).font = { bold: true };
  ind.getCell(`A${endRow + 2}`).value = "Tonnes above India's quota are assumed not to ship. Trade: Eurostat DS-045409, 2025. Quota: Reg. (EU) 2026/2819. Benchmarks after 2026 are provisional.";
  for (let n = 2; n <= endRow; n++) for (let k = 0; k <= YEARS.length; k++) ind.getCell(`${yc(k)}${n}`).numFmt = n === 2 ? "0.00" : n === 3 ? "0.0%" : "#,##0.0";

  // Desk: the example mill on /desk. Columns B to E are 2026 to 2029, the same columns as on Rules.
  const desk = wb.addWorksheet("Desk"), pos = position(0.5), quarters = [0.25, 0.5, 0.75, 1];
  desk.columns = [{ width: 52 }, ...pos.map(() => ({ width: 14 }))];
  desk.getCell("A1").value = "Carbon Desk: an example mill on verified data. Not a real company and not advice."; desk.getCell("A1").font = { bold: true };
  ([["Hot-rolled coil to the EU, tonnes a year", BOOK.tonnes, "#,##0"], ["Verified emissions, t CO₂ per tonne", BOOK.intensity, "0.00"], ["Hedge cover, 2027 to 2029", 0.5, "0%"], ["Price volatility a year", DEFAULT_RISK.sigma, "0%"]] as const)
    .forEach(([k, v, f], i) => { desk.getCell(`A${i + 2}`).value = k; const c = desk.getCell(`B${i + 2}`); c.value = v; c.fill = INPUT_FILL; c.numFmt = f; });
  desk.getRow(7).values = ["Import year", ...pos.map((x) => x.year)];
  desk.getRow(18).values = ["Certificates to hold at each 2027 quarter-end", "31 March", "30 June", "30 September", "31 December"];
  for (const n of [7, 18]) desk.getRow(n).eachCell((c) => Object.assign(c, HEAD));
  ["Certificate price €/t", "Certificates owed", "Hedged", "Open", "Cost €m"].forEach((t, i) => { desk.getCell(`A${8 + i}`).value = t; });
  const put = (ref: string, formula: string, result: number, numFmt = "#,##0") => { const c = desk.getCell(ref); c.value = { formula, result }; c.numFmt = numFmt; };
  pos.forEach((x, k) => {
    const c = col(k);
    put(`${c}8`, priceOf(c, x.year), x.price, "0.00");
    put(`${c}9`, `$B$2*MAX(0,$B$3-${factorOf(c)}*Inputs!$I$7)`, x.owed);
    put(`${c}10`, x.fixed ? "0" : `${c}9*MIN(1,MAX(0,$B$4))`, x.hedged);
    put(`${c}11`, x.fixed ? "0" : `${c}9-${c}10`, x.open);
    put(`${c}12`, `${c}9*${c}8/1000000`, x.cost / 1e6, "0.0");
  });
  const open = atRisk(0.5);
  ["Open to the carbon price €m", "10-day value at risk, 95%, €m", `Price up or down ${STRESS * 100}%, €m`].forEach((t, i) => { desk.getCell(`A${14 + i}`).value = t; });
  put("B14", "(B11*B8+C11*C8+D11*D8+E11*E8)/1000000", open / 1e6, "0.0");
  put("B15", "1.6449*B5*(10/252)^0.5*B14", valueAtRisk(open) / 1e6, "0.0");
  put("B16", `${STRESS}*B14`, (STRESS * open) / 1e6, "0.0");
  ["Law in force: on EU default values", "Agreed amendment: on measured 2026 emissions", "Owed in the end on the imports so far"].forEach((t, i) => { desk.getCell(`A${19 + i}`).value = t; });
  quarters.forEach((q, k) => {
    const c = col(k), t = BOOK.tonnes * q, free = `${factorOf("C")}*Inputs!$I$7`; // C = 2027 on Rules
    put(`${c}19`, `0.5*${q}*$B$2*MAX(0,Inputs!$G$7-${free})`, holding("force", t));
    put(`${c}20`, `0.5*${q}*$B$2*MAX(0,MIN(Inputs!$G$7,$B$3)-${free})`, holding("agreed", t));
    put(`${c}21`, `${q}*$B$2*MAX(0,$B$3-${free})`, owed(2027, t));
  });
  desk.getCell("A23").value = "2026 prices are fixed by import quarter, so there is nothing to hedge. Method and limits: https://cbam-india.vercel.app/desk";
  [readme, inp, rules, calc, out, ind].forEach((ws) => { ws.views = [{ state: "frozen", ySplit: ws === calc ? 0 : 1 }]; });
  return wb;
}
