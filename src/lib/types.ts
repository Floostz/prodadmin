// src/lib/types.ts

export type Shift = "Morning" | "Afternoon" | "Night";
export type StatusFlag = "normal" | "low_output" | "inefficient";

export interface ProductionEntry {
  id?: string;
  date: string;           // ISO date string YYYY-MM-DD
  shift: Shift;
  product: string;
  quantity: number;
  material_used: number;
  estimated_hpp: number;
  status_flag: StatusFlag;
  created_at?: number;
}

export interface FormErrors {
  date?: string;
  shift?: string;
  product?: string;
  quantity?: string;
  material_used?: string;
}

// ── Business Rules ────────────────────────────────────────
// ── Business Rules ────────────────────────────────────────
export const PRODUCTS: string[] = [
  "Gula Kelapa Cetak",
  "Gula Kelapa Bubuk",
  "Gula Aren Cetak",
  "Gula Aren Cair",
  "Gula Semut Organik",
  "Sirup Gula Kelapa",
];


export const LOW_OUTPUT_THRESHOLD = 100;   // units
export const HIGH_MATERIAL_RATIO = 1.5;    // material_used / quantity ratio
export const MATERIAL_COST_PER_UNIT = 2500; // IDR per unit of raw material

// HPP = (material_used * cost_per_unit) / quantity
export function calcHPP(quantity: number, material_used: number): number {
  if (quantity === 0) return 0;
  return Math.round((material_used * MATERIAL_COST_PER_UNIT) / quantity);
}

export function calcStatusFlag(quantity: number, material_used: number): StatusFlag {
  const ratio = material_used / quantity;
  if (quantity < LOW_OUTPUT_THRESHOLD) return "low_output";
  if (ratio > HIGH_MATERIAL_RATIO) return "inefficient";
  return "normal";
}

export function formatIDR(n: number): string {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
}
