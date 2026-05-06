// src/lib/excelParser.ts
import * as XLSX from "xlsx";
import type { ProductionEntry, Shift } from "./types";
import { calcHPP, calcStatusFlag, PRODUCTS } from "./types";

export interface ParseResult {
  valid: Omit<ProductionEntry, "id" | "created_at">[];
  errors: { row: number; message: string }[];
}

const VALID_SHIFTS = new Set<string>(["Morning", "Afternoon", "Night"]);
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function parseExcelFile(file: File): Promise<ParseResult> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target!.result as ArrayBuffer);
        const wb = XLSX.read(data, { type: "array" });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows: Record<string, unknown>[] = XLSX.utils.sheet_to_json(ws, { defval: "" });

        const valid: Omit<ProductionEntry, "id" | "created_at">[] = [];
        const errors: { row: number; message: string }[] = [];

        rows.forEach((row, idx) => {
          const rowNum = idx + 2; // Excel row (header is row 1)
          const rowErrors: string[] = [];

          // Date
          let dateStr = String(row["Date"] ?? "").trim();
          // Handle Excel serial numbers
          if (!isNaN(Number(dateStr)) && Number(dateStr) > 40000) {
            const d = XLSX.SSF.parse_date_code(Number(dateStr));
            dateStr = `${d.y}-${String(d.m).padStart(2, "0")}-${String(d.d).padStart(2, "0")}`;
          }
          if (!DATE_REGEX.test(dateStr)) rowErrors.push("Date must be YYYY-MM-DD");

          // Shift
          const shift = String(row["Shift"] ?? "").trim();
          if (!VALID_SHIFTS.has(shift)) rowErrors.push("Shift must be Morning / Afternoon / Night");

          // Product
          const product = String(row["Product"] ?? "").trim();
          if (!product) rowErrors.push("Product is required");

          // Output Qty
          const quantity = Number(row["Output Qty"] ?? row["Quantity"] ?? "");
          if (isNaN(quantity) || quantity <= 0) rowErrors.push("Output Qty must be a positive number");

          // Material Used
          const material_used = Number(row["Material Used"] ?? "");
          if (isNaN(material_used) || material_used <= 0) rowErrors.push("Material Used must be a positive number");

          if (rowErrors.length > 0) {
            errors.push({ row: rowNum, message: rowErrors.join("; ") });
          } else {
            valid.push({
              date: dateStr,
              shift: shift as Shift,
              product,
              quantity,
              material_used,
              estimated_hpp: calcHPP(quantity, material_used),
              status_flag: calcStatusFlag(quantity, material_used),
            });
          }
        });

        resolve({ valid, errors });
      } catch (err) {
        reject(new Error("Failed to parse Excel file. Please use the provided template."));
      }
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsArrayBuffer(file);
  });
}

export function downloadTemplate() {
  const ws = XLSX.utils.aoa_to_sheet([
    ["Date", "Shift", "Product", "Output Qty", "Material Used"],
    ["2024-01-15", "Morning", "Tahu Putih", 200, 180],
    ["2024-01-15", "Afternoon", "Tempe 250g", 150, 140],
  ]);
  ws["!cols"] = [{ wch: 14 }, { wch: 12 }, { wch: 18 }, { wch: 12 }, { wch: 14 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Productions");
  XLSX.writeFile(wb, "production_template.xlsx");
}
