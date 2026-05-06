// src/lib/demoData.ts
// Realistic dummy data for demo/development use
import type { ProductionEntry } from "./types";
import { calcHPP, calcStatusFlag, PRODUCTS } from "./types";

function randomBetween(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function isoDate(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split("T")[0];
}

const SHIFTS: Array<"Morning" | "Afternoon" | "Night"> = ["Morning", "Afternoon", "Night"];

export function generateDemoData(): Omit<ProductionEntry, "id" | "created_at">[] {
  const entries: Omit<ProductionEntry, "id" | "created_at">[] = [];

  for (let day = 29; day >= 0; day--) {
    const shiftsToday = randomBetween(2, 3);
    const usedShifts = SHIFTS.slice(0, shiftsToday);
    for (const shift of usedShifts) {
      const product = PRODUCTS[randomBetween(0, PRODUCTS.length - 1)];
      // Occasionally produce low output or high material usage for demo flags
      const isLow = Math.random() < 0.1;
      const isIneff = Math.random() < 0.1;
      const quantity = isLow ? randomBetween(30, 80) : randomBetween(100, 350);
      const normalRatio = randomBetween(80, 120) / 100;
      const material_used = isIneff
        ? Math.round(quantity * randomBetween(160, 200) / 100)
        : Math.round(quantity * normalRatio);

      entries.push({
        date: isoDate(day),
        shift,
        product,
        quantity,
        material_used,
        estimated_hpp: calcHPP(quantity, material_used),
        status_flag: calcStatusFlag(quantity, material_used),
      });
    }
  }
  return entries;
}
