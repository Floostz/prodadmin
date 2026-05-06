// src/pages/DashboardPage.tsx
import { createSignal, createResource, For, Show } from "solid-js";
import { fetchAllEntries, batchSaveEntries } from "../lib/db";
import { generateDemoData } from "../lib/demoData";
import { formatIDR, formatDate } from "../lib/types";
import { exportDashboardExcel } from "../lib/excelExport";
import KpiCard from "../components/KpiCard";
import ProductionChart from "../components/ProductionChart";
import styles from "./DashboardPage.module.css";

export default function DashboardPage() {
  const [seeding,    setSeeding]    = createSignal(false);
  const [seedMsg,    setSeedMsg]    = createSignal("");
  const [exporting,  setExporting]  = createSignal(false);

  const [entries, { refetch }] = createResource(async () => fetchAllEntries());

  function kpis() {
    const data = entries() ?? [];
    if (!data.length) return null;
    const today   = new Date().toISOString().split("T")[0];
    const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().split("T")[0];
    const todayEntries = data.filter(e => e.date === today);
    const weekEntries  = data.filter(e => e.date >= weekAgo);
    const todayTotal   = todayEntries.reduce((s, e) => s + e.quantity, 0);
    const weekTotal    = weekEntries.reduce((s,  e) => s + e.quantity, 0);
    const avgOutput    = weekEntries.length ? Math.round(weekTotal / weekEntries.length) : 0;
    const avgHPP       = data.length ? Math.round(data.reduce((s, e) => s + e.estimated_hpp, 0) / data.length) : 0;
    const flagged      = data.filter(e => e.status_flag !== "normal").length;
    return { todayTotal, weekTotal, avgOutput, avgHPP, flagged, total: data.length };
  }

  // Alerts: entries flagged in last 7 days
  function recentAlerts() {
    const data    = entries() ?? [];
    const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().split("T")[0];
    return data
      .filter(e => e.status_flag !== "normal" && e.date >= weekAgo)
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 8);
  }

  async function seedDemo() {
    setSeeding(true); setSeedMsg("");
    try {
      const d = generateDemoData();
      await batchSaveEntries(d);
      setSeedMsg(`✓ ${d.length} demo records loaded`);
      refetch();
    } catch { setSeedMsg("Error — check Firebase config"); }
    finally   { setSeeding(false); }
  }

  async function handleExport() {
    const data = entries() ?? [];
    if (!data.length) return;
    setExporting(true);
    try {
      // slight delay so button state updates render first
      await new Promise(r => setTimeout(r, 60));
      exportDashboardExcel(data);
    } finally { setExporting(false); }
  }

  const badgeClass = (flag: string) => {
    if (flag === "low_output")  return styles.badgeLow;
    if (flag === "inefficient") return styles.badgeIneff;
    return styles.badgeNormal;
  };
  const flagLabel = (flag: string) => {
    if (flag === "low_output")  return "Low Output";
    if (flag === "inefficient") return "Inefficient";
    return "Normal";
  };
  const alertIcon = (flag: string) => flag === "low_output" ? "⚠" : "✗";

  return (
    <div class={styles.page}>
      {/* ── Header ─────────────────────────────────── */}
      <header class={styles.header}>
        <div class={styles.titleGroup}>
          <div class={styles.eyebrow}>◈ Overview</div>
          <h1 class={styles.title}>DASHBOARD</h1>
          <p class={styles.subtitle}>Production monitor — last 30 days</p>
        </div>
        <div class={styles.headerActions}>
          <Show when={seedMsg()}>
            <span class={styles.seedMsg}>{seedMsg()}</span>
          </Show>
     
          <button
            class={styles.exportBtn}
            onClick={handleExport}
            disabled={exporting() || (entries() ?? []).length === 0}
            title="Export styled Excel report (3 sheets)"
          >
            <Show when={!exporting()} fallback={<span class={styles.exportSpinner} />}>
              <span class={styles.exportIcon}>↓</span>
            </Show>
            {exporting() ? "Exporting…" : "Export Excel"}
          </button>
        </div>
      </header>

      <div class={styles.divider} />

      {/* ── Loading ────────────────────────────────── */}
      <Show when={entries.loading}>
        <div class={styles.loadState}>Fetching production records…</div>
      </Show>

      {/* ── Empty ─────────────────────────────────── */}
      <Show when={!entries.loading && (entries() ?? []).length === 0}>
        <div class={styles.emptyState}>
          <p style="font-size:2rem;margin-bottom:12px">◎</p>
          <p>No production data yet.</p>
          <p>Use <strong>Quick Input</strong> to add entries or click <strong>Demo Data</strong> above.</p>
        </div>
      </Show>

      {/* ── Main content ──────────────────────────── */}
      <Show when={(entries() ?? []).length > 0}>

        {/* KPI Cards */}
        <div class={styles.kpiGrid}>
          <KpiCard label="Today Output"    value={kpis()?.todayTotal ?? 0} unit=" units"   accent="orange" />
          <KpiCard label="Weekly Output"   value={kpis()?.weekTotal  ?? 0} unit=" units"   accent="green"  />
          <KpiCard label="Avg / Entry"     value={kpis()?.avgOutput  ?? 0} unit=" units"   accent="blue"   />
          <KpiCard label="Avg Est. HPP"    value={formatIDR(kpis()?.avgHPP ?? 0)}           accent="purple" />
          <KpiCard label="Flagged Entries" value={kpis()?.flagged    ?? 0} unit=" issues"  accent="red"    />
          <KpiCard label="Total Records"   value={kpis()?.total      ?? 0} unit=" entries" accent="gray"   />
        </div>

        {/* Charts */}
        <div class={styles.chartsRow}>
          <div class={styles.chartCard}>
            <div class={styles.cardHeader}>
              <h2 class={styles.cardTitle}>PRODUCTION TREND</h2>
              <span class={styles.cardPill}>7 Days</span>
            </div>
            <ProductionChart entries={entries() ?? []} type="trend" />
          </div>
          <div class={styles.chartCard}>
            <div class={styles.cardHeader}>
              <h2 class={styles.cardTitle}>OUTPUT BY PRODUCT</h2>
              <span class={styles.cardPill}>All Time</span>
            </div>
            <ProductionChart entries={entries() ?? []} type="byProduct" />
          </div>
        </div>

        {/* Alerts + Table side by side */}
        <div class={styles.bottomRow}>

          {/* Alerts Panel */}
          <div class={styles.alertsCard}>
            <div class={styles.tableCardHeader}>
              <h2 class={styles.cardTitle}>ALERTS</h2>
              <span class={`${styles.cardPill} ${recentAlerts().length > 0 ? styles.pillRed : styles.pillGreen}`}>
                {recentAlerts().length > 0 ? `${recentAlerts().length} active` : "All clear"}
              </span>
            </div>

            <Show when={recentAlerts().length === 0}>
              <div class={styles.alertsEmpty}>
                <span class={styles.allClearIcon}>✓</span>
                <p>No alerts in the last 7 days</p>
              </div>
            </Show>

            <Show when={recentAlerts().length > 0}>
              <div class={styles.alertsList}>
                <For each={recentAlerts()}>
                  {(entry) => (
                    <div class={`${styles.alertItem} ${entry.status_flag === "low_output" ? styles.alertLow : styles.alertIneff}`}>
                      <span class={styles.alertBadge}>
                        {alertIcon(entry.status_flag)}
                      </span>
                      <div class={styles.alertBody}>
                        <span class={styles.alertProduct}>{entry.product}</span>
                        <span class={styles.alertMeta}>
                          {formatDate(entry.date)} · {entry.shift} · {entry.quantity.toLocaleString()} units
                        </span>
                      </div>
                      <span class={styles.alertFlag}>
                        {flagLabel(entry.status_flag)}
                      </span>
                    </div>
                  )}
                </For>
              </div>
            </Show>
          </div>

          {/* Recent Entries Table */}
          <div class={styles.tableCard}>
            <div class={styles.tableCardHeader}>
              <h2 class={styles.cardTitle}>RECENT ENTRIES</h2>
              <span class={styles.cardPill}>Latest 30</span>
            </div>
            <div class={styles.tableWrap}>
              <table class={styles.table}>
                <thead>
                  <tr>
                    <th>Date</th><th>Shift</th><th>Product</th>
                    <th>Qty</th><th>Material</th><th>Est. HPP</th><th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <For each={(entries() ?? []).slice(0, 30)}>
                    {(entry) => (
                      <tr>
                        <td class={styles.monoCell}>{formatDate(entry.date)}</td>
                        <td>{entry.shift}</td>
                        <td>{entry.product}</td>
                        <td class={styles.monoCell}>{entry.quantity.toLocaleString()}</td>
                        <td class={styles.monoCell}>{entry.material_used.toLocaleString()}</td>
                        <td class={styles.monoCell}>{formatIDR(entry.estimated_hpp)}</td>
                        <td>
                          <span class={`${styles.badge} ${badgeClass(entry.status_flag)}`}>
                            {flagLabel(entry.status_flag)}
                          </span>
                        </td>
                      </tr>
                    )}
                  </For>
                </tbody>
              </table>
            </div>
          </div>

        </div>{/* end bottomRow */}
      </Show>
    </div>
  );
}
