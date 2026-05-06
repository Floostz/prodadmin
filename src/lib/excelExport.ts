// src/lib/excelExport.ts
// Client-side styled Excel export using xlsx-js-style
// Install: npm install xlsx-js-style

import XLSXStyle from "xlsx-js-style";
import type { ProductionEntry } from "./types";
import { formatIDR } from "./types";

// ── Colour palette (ARGB hex, no #) ────────────────────
const C = {
  // Header row
  headerBg:    "FF1A1E28",   // dark slate
  headerFg:    "FFF5A623",   // amber
  // Section title rows
  sectionBg:   "FF222738",
  sectionFg:   "FFE8EAF0",
  // Sub-header rows
  subHdrBg:    "FF2A2F42",
  subHdrFg:    "FF9BA3BE",
  // Data rows
  rowEvenBg:   "FF13161E",
  rowOddBg:    "FF0D0F14",
  dataFg:      "FFE8EAF0",
  monoFg:      "FFB0B8D0",
  // Status badges
  normalBg:    "FF0D2818",   normalFg: "FF22C55E",
  lowBg:       "FF1F1A00",   lowFg:    "FFEAB308",
  ineffBg:     "FF2A0B0B",   ineffFg:  "FFEF4444",
  // KPI highlight
  kpiBg:       "FF1A1E28",
  kpiFg:       "FFF5A623",
  // Summary row
  sumBg:       "FF1E2030",
  sumFg:       "FFF5A623",
  // White / border
  border:      "FF2A2F42",
  white:       "FFFFFFFF",
};

// ── Helper: make a cell ──────────────────────────────────
function cell(
  v: string | number,
  opts: {
    bold?: boolean;
    italic?: boolean;
    bg?: string;
    fg?: string;
    sz?: number;
    font?: string;
    align?: "left" | "center" | "right";
    wrapText?: boolean;
    numFmt?: string;
    border?: boolean;
  } = {}
) {
  const {
    bold = false, italic = false,
    bg, fg = C.dataFg, sz = 10,
    font = "Arial",
    align = "left",
    wrapText = false,
    numFmt,
    border = true,
  } = opts;

  const borderStyle = border
    ? {
        top:    { style: "thin", color: { rgb: C.border } },
        bottom: { style: "thin", color: { rgb: C.border } },
        left:   { style: "thin", color: { rgb: C.border } },
        right:  { style: "thin", color: { rgb: C.border } },
      }
    : undefined;

  return {
    v,
    t: typeof v === "number" ? "n" : "s",
    s: {
      font: { name: font, sz, bold, italic, color: { rgb: fg } },
      fill: bg ? { patternType: "solid", fgColor: { rgb: bg } } : undefined,
      alignment: { horizontal: align, vertical: "center", wrapText },
      border: borderStyle,
      numFmt,
    },
  };
}

function emptyCell(bg?: string) {
  return cell("", { bg, border: true });
}

// ── Main export function ─────────────────────────────────
export function exportDashboardExcel(entries: ProductionEntry[]) {
  const wb = XLSXStyle.utils.book_new();

  // ═══════════════════════════════════════════════════════
  //  SHEET 1: Production Report
  // ═══════════════════════════════════════════════════════
  buildProductionSheet(wb, entries);

  // ═══════════════════════════════════════════════════════
  //  SHEET 2: Summary & KPIs
  // ═══════════════════════════════════════════════════════
  buildSummarySheet(wb, entries);

  // ═══════════════════════════════════════════════════════
  //  SHEET 3: By Product
  // ═══════════════════════════════════════════════════════
  buildByProductSheet(wb, entries);

  const fileName = `prodadmin_report_${new Date().toISOString().split("T")[0]}.xlsx`;
  XLSXStyle.writeFile(wb, fileName);
}

// ── Sheet 1: Full Production Log ────────────────────────
function buildProductionSheet(wb: any, entries: ProductionEntry[]) {
  const ws: any = {};
  let r = 0;

  // Title block
  ws[addr(r, 0)] = cell("PRODADMIN — PRODUCTION REPORT", {
    bold: true, sz: 16, font: "Arial",
    bg: C.headerBg, fg: C.headerFg,
    align: "center", border: false,
  });
  for (let c = 1; c <= 6; c++) ws[addr(r, c)] = emptyCell(C.headerBg);
  r++;

  ws[addr(r, 0)] = cell(`Generated: ${new Date().toLocaleString("id-ID")}`, {
    italic: true, sz: 9, fg: "FF9BA3BE",
    bg: C.headerBg, align: "center", border: false,
  });
  for (let c = 1; c <= 6; c++) ws[addr(r, c)] = emptyCell(C.headerBg);
  r++;

  ws[addr(r, 0)] = cell(`Total Entries: ${entries.length}`, {
    italic: true, sz: 9, fg: "FF9BA3BE",
    bg: C.headerBg, align: "center", border: false,
  });
  for (let c = 1; c <= 6; c++) ws[addr(r, c)] = emptyCell(C.headerBg);
  r++;

  // Blank spacer
  for (let c = 0; c <= 6; c++) ws[addr(r, c)] = emptyCell();
  r++;

  // Column headers
  const HEADERS = ["Date", "Shift", "Product", "Output Qty", "Material Used", "Est. HPP (IDR)", "Status"];
  HEADERS.forEach((h, c) => {
    ws[addr(r, c)] = cell(h, {
      bold: true, sz: 10,
      bg: C.subHdrBg, fg: C.subHdrFg,
      align: "center",
    });
  });
  r++;

  // Data rows
  const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date));
  sorted.forEach((e, i) => {
    const bg = i % 2 === 0 ? C.rowEvenBg : C.rowOddBg;

    ws[addr(r, 0)] = cell(e.date, { bg, fg: C.monoFg, font: "Courier New", sz: 9 });
    ws[addr(r, 1)] = cell(e.shift, { bg, align: "center" });
    ws[addr(r, 2)] = cell(e.product, { bg, bold: true });
    ws[addr(r, 3)] = cell(e.quantity, { bg, fg: C.white, align: "right", numFmt: "#,##0" });
    ws[addr(r, 4)] = cell(e.material_used, { bg, fg: C.monoFg, align: "right", numFmt: "#,##0" });
    ws[addr(r, 5)] = cell(e.estimated_hpp, { bg, fg: C.kpiFg, align: "right", numFmt: "#,##0" });

    // Status badge colours
    let statusBg = C.normalBg, statusFg = C.normalFg, statusText = "Normal";
    if (e.status_flag === "low_output")  { statusBg = C.lowBg;   statusFg = C.lowFg;   statusText = "⚠ Low Output"; }
    if (e.status_flag === "inefficient") { statusBg = C.ineffBg; statusFg = C.ineffFg; statusText = "✗ Inefficient"; }
    ws[addr(r, 6)] = cell(statusText, { bg: statusBg, fg: statusFg, bold: true, align: "center", sz: 9 });
    r++;
  });

  // Summary / totals row
  for (let c = 0; c <= 6; c++) ws[addr(r, c)] = emptyCell(C.subHdrBg);
  r++;

  const totalQty = entries.reduce((s, e) => s + e.quantity, 0);
  const totalMat = entries.reduce((s, e) => s + e.material_used, 0);
  const avgHPP   = entries.length ? Math.round(entries.reduce((s, e) => s + e.estimated_hpp, 0) / entries.length) : 0;
  const flaggedN  = entries.filter(e => e.status_flag !== "normal").length;

  ws[addr(r, 0)] = cell("TOTALS / SUMMARY", { bold: true, bg: C.sumBg, fg: C.sumFg, sz: 10 });
  ws[addr(r, 1)] = emptyCell(C.sumBg);
  ws[addr(r, 2)] = cell(`${entries.length} entries`, { bg: C.sumBg, fg: C.monoFg, align: "center" });
  ws[addr(r, 3)] = cell(totalQty, { bold: true, bg: C.sumBg, fg: C.white, align: "right", numFmt: "#,##0" });
  ws[addr(r, 4)] = cell(totalMat, { bg: C.sumBg, fg: C.monoFg, align: "right", numFmt: "#,##0" });
  ws[addr(r, 5)] = cell(avgHPP, { bold: true, bg: C.sumBg, fg: C.kpiFg, align: "right", numFmt: "#,##0" });
  ws[addr(r, 6)] = cell(`${flaggedN} flagged`, { bg: flaggedN > 0 ? C.lowBg : C.sumBg, fg: flaggedN > 0 ? C.lowFg : C.monoFg, bold: true, align: "center" });

  // Set sheet range and column widths
  ws["!ref"] = `A1:G${r + 1}`;
  ws["!cols"] = [
    { wch: 14 }, { wch: 12 }, { wch: 20 },
    { wch: 13 }, { wch: 14 }, { wch: 18 }, { wch: 16 },
  ];
  ws["!rows"] = [{ hpt: 28 }, { hpt: 16 }, { hpt: 16 }, { hpt: 8 }, { hpt: 18 }];

  // Merge title row across all columns
  ws["!merges"] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 6 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 6 } },
    { s: { r: 2, c: 0 }, e: { r: 2, c: 6 } },
  ];

  XLSXStyle.utils.book_append_sheet(wb, ws, "Production Log");
}

// ── Sheet 2: KPI Summary ────────────────────────────────
function buildSummarySheet(wb: any, entries: ProductionEntry[]) {
  const ws: any = {};
  let r = 0;

  // Title
  ws[addr(r, 0)] = cell("KPI SUMMARY", { bold: true, sz: 14, bg: C.headerBg, fg: C.headerFg, align: "center", border: false });
  ws[addr(r, 1)] = emptyCell(C.headerBg);
  ws[addr(r, 2)] = emptyCell(C.headerBg);
  r++;
  ws[addr(r, 0)] = cell(`Period: ${entries.length > 0 ? entries[entries.length-1].date : "N/A"} → ${entries.length > 0 ? entries[0].date : "N/A"}`, { italic: true, sz: 9, fg: "FF9BA3BE", bg: C.headerBg, align: "center", border: false });
  ws[addr(r, 1)] = emptyCell(C.headerBg);
  ws[addr(r, 2)] = emptyCell(C.headerBg);
  r++;
  for (let c = 0; c <= 2; c++) ws[addr(r, c)] = emptyCell();
  r++;

  // KPI table header
  ["Metric", "Value", "Unit"].forEach((h, c) => {
    ws[addr(r, c)] = cell(h, { bold: true, bg: C.subHdrBg, fg: C.subHdrFg, align: "center" });
  });
  r++;

  // Build KPIs
  const today   = new Date().toISOString().split("T")[0];
  const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().split("T")[0];
  const todayE  = entries.filter(e => e.date === today);
  const weekE   = entries.filter(e => e.date >= weekAgo);
  const totalQty    = entries.reduce((s, e) => s + e.quantity, 0);
  const weekQty     = weekE.reduce((s, e) => s + e.quantity, 0);
  const todayQty    = todayE.reduce((s, e) => s + e.quantity, 0);
  const avgOutput   = weekE.length ? Math.round(weekQty / weekE.length) : 0;
  const avgHPP      = entries.length ? Math.round(entries.reduce((s, e) => s + e.estimated_hpp, 0) / entries.length) : 0;
  const flaggedN     = entries.filter(e => e.status_flag !== "normal").length;
  const flaggedPct  = entries.length ? Math.round(flaggedN / entries.length * 100) : 0;
  const normalN     = entries.filter(e => e.status_flag === "normal").length;
  const lowN        = entries.filter(e => e.status_flag === "low_output").length;
  const ineffN      = entries.filter(e => e.status_flag === "inefficient").length;

  const kpis: [string, number | string, string, string?, string?][] = [
    ["Total Records",        entries.length, "entries",   C.rowEvenBg, C.dataFg],
    ["Total Output (All)",   totalQty,       "units",     C.rowOddBg,  C.white],
    ["Today's Output",       todayQty,       "units",     C.rowEvenBg, C.kpiFg],
    ["Weekly Output (7d)",   weekQty,        "units",     C.rowOddBg,  C.white],
    ["Avg Output / Entry",   avgOutput,      "units/entry",C.rowEvenBg, C.monoFg],
    ["Avg Est. HPP",         avgHPP,         "IDR/unit",  C.rowOddBg,  C.kpiFg],
    ["Flagged Entries",      flaggedN,       `entries (${flaggedPct}%)`, flaggedN > 0 ? C.lowBg : C.rowEvenBg, flaggedN > 0 ? C.lowFg : C.dataFg],
    ["— Normal",             normalN,        "entries",   C.rowOddBg,  C.normalFg],
    ["— Low Output",         lowN,           "entries",   C.rowEvenBg, C.lowFg],
    ["— Inefficient",        ineffN,         "entries",   C.rowOddBg,  C.ineffFg],
  ];

  kpis.forEach(([label, value, unit, bg, fg], i) => {
    const rowBg = bg ?? (i % 2 === 0 ? C.rowEvenBg : C.rowOddBg);
    const rowFg = fg ?? C.dataFg;
    ws[addr(r, 0)] = cell(label,              { bg: rowBg, fg: rowFg, bold: label.startsWith("—") ? false : true });
    ws[addr(r, 1)] = cell(typeof value === "number" ? value : value, { bg: rowBg, fg: rowFg, bold: true, align: "right", numFmt: typeof value === "number" && value > 999 ? "#,##0" : undefined });
    ws[addr(r, 2)] = cell(unit,               { bg: rowBg, fg: "FF9BA3BE", align: "left", italic: true, sz: 9 });
    r++;
  });

  ws["!ref"] = `A1:C${r + 1}`;
  ws["!cols"] = [{ wch: 26 }, { wch: 16 }, { wch: 18 }];
  ws["!merges"] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 2 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 2 } },
  ];

  XLSXStyle.utils.book_append_sheet(wb, ws, "KPI Summary");
}

// ── Sheet 3: By Product breakdown ───────────────────────
function buildByProductSheet(wb: any, entries: ProductionEntry[]) {
  const ws: any = {};
  let r = 0;

  // Title
  ws[addr(r, 0)] = cell("OUTPUT BY PRODUCT", { bold: true, sz: 14, bg: C.headerBg, fg: C.headerFg, align: "center", border: false });
  for (let c = 1; c <= 4; c++) ws[addr(r, c)] = emptyCell(C.headerBg);
  r++;
  for (let c = 0; c <= 4; c++) ws[addr(r, c)] = emptyCell();
  r++;

  // Headers
  ["Product", "Total Output", "Avg HPP (IDR)", "Entries", "% of Total"].forEach((h, c) => {
    ws[addr(r, c)] = cell(h, { bold: true, bg: C.subHdrBg, fg: C.subHdrFg, align: "center" });
  });
  r++;

  // Aggregate by product
  const map: Record<string, { qty: number; hpp: number[]; count: number }> = {};
  entries.forEach(e => {
    if (!map[e.product]) map[e.product] = { qty: 0, hpp: [], count: 0 };
    map[e.product].qty += e.quantity;
    map[e.product].hpp.push(e.estimated_hpp);
    map[e.product].count++;
  });

  const totalQty = entries.reduce((s, e) => s + e.quantity, 0);
  const rows = Object.entries(map).sort((a, b) => b[1].qty - a[1].qty);

  rows.forEach(([product, data], i) => {
    const bg = i % 2 === 0 ? C.rowEvenBg : C.rowOddBg;
    const avgHPP = Math.round(data.hpp.reduce((s, v) => s + v, 0) / data.hpp.length);
    const pct = totalQty > 0 ? (data.qty / totalQty * 100).toFixed(1) + "%" : "0%";

    ws[addr(r, 0)] = cell(product,    { bg, bold: true });
    ws[addr(r, 1)] = cell(data.qty,   { bg, fg: C.white, align: "right", numFmt: "#,##0" });
    ws[addr(r, 2)] = cell(avgHPP,     { bg, fg: C.kpiFg, align: "right", numFmt: "#,##0" });
    ws[addr(r, 3)] = cell(data.count, { bg, fg: C.monoFg, align: "right", numFmt: "#,##0" });
    ws[addr(r, 4)] = cell(pct,        { bg, fg: C.monoFg, align: "right" });
    r++;
  });

  // Total row
  const totalCount = entries.length;
  const avgAllHPP = entries.length ? Math.round(entries.reduce((s, e) => s + e.estimated_hpp, 0) / entries.length) : 0;
  ws[addr(r, 0)] = cell("TOTAL",    { bold: true, bg: C.sumBg, fg: C.sumFg });
  ws[addr(r, 1)] = cell(totalQty,   { bold: true, bg: C.sumBg, fg: C.white, align: "right", numFmt: "#,##0" });
  ws[addr(r, 2)] = cell(avgAllHPP,  { bold: true, bg: C.sumBg, fg: C.kpiFg, align: "right", numFmt: "#,##0" });
  ws[addr(r, 3)] = cell(totalCount, { bold: true, bg: C.sumBg, fg: C.monoFg, align: "right", numFmt: "#,##0" });
  ws[addr(r, 4)] = cell("100%",     { bold: true, bg: C.sumBg, fg: C.monoFg, align: "right" });

  ws["!ref"] = `A1:E${r + 1}`;
  ws["!cols"] = [{ wch: 22 }, { wch: 15 }, { wch: 16 }, { wch: 10 }, { wch: 12 }];
  ws["!merges"] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 4 } }];

  XLSXStyle.utils.book_append_sheet(wb, ws, "By Product");
}

// ── Utility: column+row → A1 address ────────────────────
function addr(row: number, col: number): string {
  let s = "";
  let n = col;
  do {
    s = String.fromCharCode(65 + (n % 26)) + s;
    n = Math.floor(n / 26) - 1;
  } while (n >= 0);
  return s + (row + 1);
}
