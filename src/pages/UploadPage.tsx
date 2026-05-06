// src/pages/UploadPage.tsx
import { createSignal, For, Show } from "solid-js";
import { parseExcelFile, downloadTemplate, type ParseResult } from "../lib/excelParser";
import { batchSaveEntries } from "../lib/db";
import { formatDate, formatIDR } from "../lib/types";
import styles from "./UploadPage.module.css";

type UploadState = "idle" | "parsing" | "preview" | "saving" | "done" | "error";

export default function UploadPage() {
  const [state, setState] = createSignal<UploadState>("idle");
  const [parseResult, setParseResult] = createSignal<ParseResult | null>(null);
  const [savedCount, setSavedCount] = createSignal(0);
  const [globalError, setGlobalError] = createSignal("");
  let fileInput!: HTMLInputElement;

  async function handleFile(file: File) {
    setGlobalError(""); setState("parsing");
    try {
      const result = await parseExcelFile(file);
      setParseResult(result); setState("preview");
    } catch (e: any) {
      setGlobalError(e.message ?? "Parse failed"); setState("error");
    }
  }

  function onFileChange(e: Event) {
    const file = (e.currentTarget as HTMLInputElement).files?.[0];
    if (file) handleFile(file);
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    const file = e.dataTransfer?.files[0];
    if (file) handleFile(file);
  }

  async function handleImport() {
    const result = parseResult();
    if (!result || result.valid.length === 0) return;
    setState("saving");
    try {
      const count = await batchSaveEntries(result.valid);
      setSavedCount(count); setState("done");
    } catch {
      setGlobalError("Failed to save to Firestore. Check Firebase config.");
      setState("error");
    }
  }

  function reset() {
    setState("idle"); setParseResult(null);
    setSavedCount(0); setGlobalError("");
    if (fileInput) fileInput.value = "";
  }

  const flagColor = (f: string) =>
    f === "low_output" ? "var(--yellow)" : f === "inefficient" ? "var(--red)" : "var(--green)";

  return (
    <div class={styles.page}>
      <header class={styles.header}>
        <div class={styles.titleGroup}>
          <div class={styles.eyebrow}>⊞ Import</div>
          <h1 class={styles.title}>EXCEL UPLOAD</h1>
          <p class={styles.subtitle}>Bulk-import production records from spreadsheet</p>
        </div>
      
      </header>

      <div class={styles.divider} />

      {/* Idle */}
      <Show when={state() === "idle"}>
        <div
          class={styles.dropZone}
          onDrop={onDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => fileInput.click()}
        >
          <div class={styles.dropIconWrap}>⊞</div>
          <p class={styles.dropText}>Drop your Excel file here, or click to browse</p>
          <p class={styles.dropSub}>.xlsx or .xls · max 5MB</p>
          <input ref={fileInput} type="file" accept=".xlsx,.xls" style="display:none" onChange={onFileChange} />
        </div>

        <div class={styles.formatGuide}>
          <h3 class={styles.guideTitle}>REQUIRED COLUMN FORMAT</h3>
          <table class={styles.guideTable}>
            <thead>
              <tr><th>Column</th><th>Format</th><th>Example</th></tr>
            </thead>
            <tbody>
              <tr><td>Date</td><td>YYYY-MM-DD</td><td>2024-01-15</td></tr>
              <tr><td>Shift</td><td>Morning / Afternoon / Night</td><td>Morning</td></tr>
              <tr><td>Product</td><td>Text</td><td>Tahu Putih</td></tr>
              <tr><td>Output Qty</td><td>Number &gt; 0</td><td>200</td></tr>
              <tr><td>Material Used</td><td>Number &gt; 0</td><td>180</td></tr>
            </tbody>
          </table>
        </div>
      </Show>

      {/* Parsing */}
      <Show when={state() === "parsing"}>
        <div class={styles.statusBox}>Parsing file…</div>
      </Show>

      {/* Error */}
      <Show when={state() === "error"}>
        <div class={styles.errorBox}>
          <p>{globalError()}</p>
          <button class={styles.retryBtn} onClick={reset}>Try Again</button>
        </div>
      </Show>

      {/* Saving */}
      <Show when={state() === "saving"}>
        <div class={styles.statusBox}>
          Saving {parseResult()?.valid.length} records to Firestore…
        </div>
      </Show>

      {/* Done */}
      <Show when={state() === "done"}>
        <div class={styles.successBox}>
          <p class={styles.doneTitle}>✓ IMPORT COMPLETE</p>
          <p>{savedCount()} records saved successfully.</p>
          <button class={styles.retryBtn} onClick={reset}>Upload Another File</button>
        </div>
      </Show>

      {/* Preview */}
      <Show when={state() === "preview" && parseResult() !== null}>
        {() => {
          const result = parseResult()!;
          return (
            <div class={styles.preview}>
              <div class={styles.summaryRow}>
                <div class={`${styles.summaryChip} ${styles.chipGreen}`}>
                  ✓ {result.valid.length} valid rows
                </div>
                {result.errors.length > 0 && (
                  <div class={`${styles.summaryChip} ${styles.chipRed}`}>
                    ✗ {result.errors.length} invalid rows
                  </div>
                )}
              </div>

              <Show when={result.errors.length > 0}>
                <div class={styles.errorSection}>
                  <h3 class={styles.sectionTitle}>VALIDATION ERRORS — ROWS SKIPPED</h3>
                  <div class={styles.errorList}>
                    <For each={result.errors}>
                      {(err) => (
                        <div class={styles.errorItem}>
                          <span class={styles.rowNum}>Row {err.row}</span>
                          <span class={styles.errDetail}>{err.message}</span>
                        </div>
                      )}
                    </For>
                  </div>
                </div>
              </Show>

              <Show when={result.valid.length > 0}>
                <div class={styles.tableSection}>
                  <h3 class={styles.sectionTitle}>VALID ROWS PREVIEW (first 20)</h3>
                  <div class={styles.tableWrap}>
                    <table class={styles.table}>
                      <thead>
                        <tr>
                          <th>Date</th><th>Shift</th><th>Product</th>
                          <th>Qty</th><th>Material</th><th>Est. HPP</th><th>Flag</th>
                        </tr>
                      </thead>
                      <tbody>
                        <For each={result.valid.slice(0, 20)}>
                          {(row) => (
                            <tr>
                              <td class={styles.mono}>{formatDate(row.date)}</td>
                              <td>{row.shift}</td>
                              <td>{row.product}</td>
                              <td class={styles.mono}>{row.quantity.toLocaleString()}</td>
                              <td class={styles.mono}>{row.material_used.toLocaleString()}</td>
                              <td class={styles.mono}>{formatIDR(row.estimated_hpp)}</td>
                              <td>
                                <span class={styles.badge} style={{ color: flagColor(row.status_flag) }}>
                                  ● {row.status_flag}
                                </span>
                              </td>
                            </tr>
                          )}
                        </For>
                      </tbody>
                    </table>
                  </div>
                </div>

                <div class={styles.actionRow}>
                  <button class={styles.cancelBtn} onClick={reset}>Cancel</button>
                  <button class={styles.importBtn} onClick={handleImport}>
                    IMPORT {result.valid.length} RECORDS →
                  </button>
                </div>
              </Show>

              <Show when={result.valid.length === 0}>
                <div class={styles.errorBox}>
                  <p>No valid rows to import. Fix the errors above and re-upload.</p>
                  <button class={styles.retryBtn} onClick={reset}>Try Again</button>
                </div>
              </Show>
            </div>
          );
        }}
      </Show>
    </div>
  );
}
