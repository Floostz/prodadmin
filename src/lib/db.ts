// src/lib/db.ts
import {
  collection, addDoc, getDocs, query, orderBy,
  Timestamp, where, limit,
} from "firebase/firestore";
import { db } from "./firebase";
import type { ProductionEntry } from "./types";

const COL = "productions";

export async function saveEntry(entry: Omit<ProductionEntry, "id" | "created_at">): Promise<string> {
  const doc = await addDoc(collection(db, COL), {
    ...entry,
    created_at: Timestamp.now(),
  });
  return doc.id;
}

export async function fetchAllEntries(): Promise<ProductionEntry[]> {
  const q = query(collection(db, COL), orderBy("date", "desc"), limit(200));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProductionEntry, "id">) }));
}

export async function fetchEntriesByDateRange(start: string, end: string): Promise<ProductionEntry[]> {
  const q = query(
    collection(db, COL),
    where("date", ">=", start),
    where("date", "<=", end),
    orderBy("date", "asc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProductionEntry, "id">) }));
}

// Batch insert (for Excel upload)
export async function batchSaveEntries(entries: Omit<ProductionEntry, "id" | "created_at">[]): Promise<number> {
  let saved = 0;
  for (const entry of entries) {
    await addDoc(collection(db, COL), { ...entry, created_at: Timestamp.now() });
    saved++;
  }
  return saved;
}
