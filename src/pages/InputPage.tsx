// src/pages/InputPage.tsx
import { createSignal, Show } from "solid-js";
import { saveEntry } from "../lib/db";
import { PRODUCTS, calcHPP, calcStatusFlag, formatIDR, type Shift, type FormErrors } from "../lib/types";
import styles from "./InputPage.module.css";

const SHIFTS: Shift[] = ["Morning", "Afternoon", "Night"];

export default function InputPage() {
  const [date, setDate] = createSignal(new Date().toISOString().split("T")[0]);
  const [shift, setShift] = createSignal<Shift>("Morning");
  const [product, setProduct] = createSignal(PRODUCTS[0]);
  const [quantity, setQuantity] = createSignal("");
  const [materialUsed, setMaterialUsed] = createSignal("");
  const [errors, setErrors] = createSignal<FormErrors>({});
  const [saving, setSaving] = createSignal(false);
  const [successMsg, setSuccessMsg] = createSignal("");

  const qty = () => parseFloat(quantity()) || 0;
  const mat = () => parseFloat(materialUsed()) || 0;
  const previewHPP  = () => (qty() > 0 && mat() > 0 ? calcHPP(qty(), mat()) : null);
  const previewFlag = () => (qty() > 0 && mat() > 0 ? calcStatusFlag(qty(), mat()) : null);

  function validate(): boolean {
    const e: FormErrors = {};
    if (!date()) e.date = "Date is required";
    const q = parseFloat(quantity());
    if (isNaN(q) || q <= 0) e.quantity = "Must be a positive number";
    const m = parseFloat(materialUsed());
    if (isNaN(m) || m <= 0) e.material_used = "Must be a positive number";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e: Event) {
    e.preventDefault();
    setSuccessMsg("");
    if (!validate()) return;
    setSaving(true);
    try {
      const q = parseFloat(quantity()), m = parseFloat(materialUsed());
      await saveEntry({ date: date(), shift: shift(), product: product(), quantity: q, material_used: m, estimated_hpp: calcHPP(q, m), status_flag: calcStatusFlag(q, m) });
      setSuccessMsg(`Entry saved — ${product()}, ${q} units`);
      setQuantity(""); setMaterialUsed(""); setErrors({});
    } catch { setErrors({ quantity: "Save failed — check Firebase." }); }
    finally { setSaving(false); }
  }

  const flagStyle = (flag: string) => {
    if (flag === "low_output")  return { color: "var(--yellow)", background: "var(--yellow-dim)" };
    if (flag === "inefficient") return { color: "var(--red)", background: "var(--red-dim)" };
    return { color: "var(--green)", background: "var(--green-dim)" };
  };
  const flagText = (flag: string) => {
    if (flag === "low_output")  return "⚠ Low Output";
    if (flag === "inefficient") return "✗ Inefficient";
    return "✓ Normal";
  };

  return (
    <div class={styles.page}>
      <header class={styles.header}>
        <div class={styles.eyebrow}>⊕ Data Entry</div>
        <h1 class={styles.title}>QUICK INPUT</h1>
        <p class={styles.subtitle}>Fast production entry — no spreadsheet needed</p>
      </header>

      <div class={styles.divider} />

      <div class={styles.layout}>
        {/* Form */}
        <div class={styles.formCard}>
          <form onSubmit={handleSubmit} class={styles.formBody}>
            <div class={styles.row2}>
              <div class={styles.field}>
                <label class={styles.label}>Date</label>
                <input class={`${styles.input} ${errors().date ? styles.inputError : ""}`} type="date" value={date()} onInput={(e)=>setDate(e.currentTarget.value)} />
                {errors().date && <span class={styles.errMsg}>{errors().date}</span>}
              </div>
              <div class={styles.field}>
                <label class={styles.label}>Shift</label>
                <select class={styles.input} value={shift()} onChange={(e)=>setShift(e.currentTarget.value as Shift)}>
                  {SHIFTS.map(s=><option value={s}>{s}</option>)}
                </select>
              </div>
            </div>

            <div class={styles.field}>
              <label class={styles.label}>Product</label>
              <select class={styles.input} value={product()} onChange={(e)=>setProduct(e.currentTarget.value)}>
                {PRODUCTS.map(p=><option value={p}>{p}</option>)}
              </select>
            </div>

            <div class={styles.row2}>
              <div class={styles.field}>
                <label class={styles.label}>Output Qty <span class={styles.labelUnit}>(units)</span></label>
                <input class={`${styles.input} ${errors().quantity ? styles.inputError : ""}`} type="number" min="1" step="1" placeholder="e.g. 200" value={quantity()} onInput={(e)=>setQuantity(e.currentTarget.value)} />
                {errors().quantity && <span class={styles.errMsg}>{errors().quantity}</span>}
              </div>
              <div class={styles.field}>
                <label class={styles.label}>Material Used <span class={styles.labelUnit}>(units)</span></label>
                <input class={`${styles.input} ${errors().material_used ? styles.inputError : ""}`} type="number" min="1" step="1" placeholder="e.g. 180" value={materialUsed()} onInput={(e)=>setMaterialUsed(e.currentTarget.value)} />
                {errors().material_used && <span class={styles.errMsg}>{errors().material_used}</span>}
              </div>
            </div>

            {successMsg() && <div class={styles.success}>✓ {successMsg()}</div>}

            <button class={styles.submitBtn} type="submit" disabled={saving()}>
              {saving() ? "SAVING…" : "SAVE ENTRY →"}
            </button>
          </form>
        </div>

        {/* Live Preview */}
        <div class={styles.preview}>
          <div class={styles.previewHead}>
            <div class={styles.previewDot} />
            <span class={styles.previewTitle}>Live Preview</span>
          </div>
          <div class={styles.previewBody}>
            <div class={styles.previewRow}>
              <span class={styles.previewKey}>Date</span>
              <span class={styles.previewVal}>{date() || "—"}</span>
            </div>
            <div class={styles.previewRow}>
              <span class={styles.previewKey}>Shift</span>
              <span class={styles.previewVal}>{shift()}</span>
            </div>
            <div class={styles.previewRow}>
              <span class={styles.previewKey}>Product</span>
              <span class={styles.previewVal}>{product()}</span>
            </div>
            <div class={styles.previewRow}>
              <span class={styles.previewKey}>Output</span>
              <span class={styles.previewVal}>{qty() > 0 ? qty().toLocaleString() : "—"}</span>
            </div>
            <div class={styles.previewRow}>
              <span class={styles.previewKey}>Material</span>
              <span class={styles.previewVal}>{mat() > 0 ? mat().toLocaleString() : "—"}</span>
            </div>
            <div class={styles.previewSep} />
            <div class={styles.previewRow}>
              <span class={styles.previewKey}>Est. HPP</span>
              <span class={`${styles.previewVal} ${styles.hppVal}`}>
                {previewHPP() != null ? formatIDR(previewHPP()!) : "—"}
              </span>
            </div>
          </div>
          <Show when={previewFlag()}>
            {() => (
              <div class={styles.flagChip} style={flagStyle(previewFlag()!)}>
                {flagText(previewFlag()!)}
              </div>
            )}
          </Show>
          <div class={styles.hppFormula}>
            HPP = (material × Rp2.500)<br/>÷ quantity output
          </div>
        </div>
      </div>
    </div>
  );
}
