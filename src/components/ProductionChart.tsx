// src/components/ProductionChart.tsx
import { onMount, onCleanup, createEffect } from "solid-js";
import Chart from "chart.js/auto";
import type { ProductionEntry } from "../lib/types";

interface Props {
  entries: ProductionEntry[];
  type: "trend" | "byProduct";
}

export default function ProductionChart(props: Props) {
  let canvas!: HTMLCanvasElement;
  let chart: Chart | null = null;

  function buildTrendData() {
    const days: string[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push(d.toISOString().split("T")[0]);
    }
    const totals = days.map((day) =>
      props.entries.filter((e) => e.date === day).reduce((s, e) => s + e.quantity, 0)
    );
    const labels = days.map((d) =>
      new Date(d + "T00:00:00").toLocaleDateString("id-ID", { weekday: "short", day: "numeric" })
    );
    return { labels, totals };
  }

  function buildProductData() {
    const map: Record<string, number> = {};
    props.entries.forEach((e) => { map[e.product] = (map[e.product] ?? 0) + e.quantity; });
    const sorted = Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 7);
    return { labels: sorted.map((x) => x[0]), totals: sorted.map((x) => x[1]) };
  }

  // Vibrant palette for bar chart
  const BAR_COLORS = [
    "#f5a623", "#3b82f6", "#22c55e", "#a855f7",
    "#ef4444", "#eab308", "#06b6d4",
  ];

  const GRID_COLOR  = "rgba(42,47,66,0.8)";
  const TICK_COLOR  = "#5c6580";
  const FONT_FAMILY = "'DM Mono', monospace";

  function buildChart() {
    if (chart) { chart.destroy(); chart = null; }
    const ctx = canvas.getContext("2d")!;

    if (props.type === "trend") {
      const { labels, totals } = buildTrendData();

      // Gradient fill
      const gradient = ctx.createLinearGradient(0, 0, 0, 220);
      gradient.addColorStop(0, "rgba(245,166,35,0.25)");
      gradient.addColorStop(1, "rgba(245,166,35,0.02)");

      chart = new Chart(ctx, {
        type: "line",
        data: {
          labels,
          datasets: [{
            label: "Output",
            data: totals,
            borderColor: "#f5a623",
            backgroundColor: gradient,
            borderWidth: 2.5,
            pointBackgroundColor: "#f5a623",
            pointBorderColor: "#0d0f14",
            pointBorderWidth: 2,
            pointRadius: 5,
            pointHoverRadius: 7,
            fill: true,
            tension: 0.4,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: "#1a1e28",
              borderColor: "#2a2f42",
              borderWidth: 1,
              titleColor: "#9ba3be",
              bodyColor: "#e8eaf0",
              titleFont: { family: FONT_FAMILY, size: 11 },
              bodyFont: { family: FONT_FAMILY, size: 12 },
              padding: 10,
            },
          },
          scales: {
            x: {
              grid: { display: false },
              border: { color: "transparent" },
              ticks: { color: TICK_COLOR, font: { family: FONT_FAMILY, size: 10 } },
            },
            y: {
              grid: { color: GRID_COLOR },
              border: { color: "transparent", dash: [4, 4] },
              ticks: { color: TICK_COLOR, font: { family: FONT_FAMILY, size: 10 } },
            },
          },
        },
      });
    } else {
      const { labels, totals } = buildProductData();
      chart = new Chart(ctx, {
        type: "bar",
        data: {
          labels,
          datasets: [{
            label: "Total Output",
            data: totals,
            backgroundColor: BAR_COLORS.slice(0, labels.length).map(c => c + "cc"),
            borderColor: BAR_COLORS.slice(0, labels.length),
            borderWidth: 1.5,
            borderRadius: 5,
            borderSkipped: false,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: "#1a1e28",
              borderColor: "#2a2f42",
              borderWidth: 1,
              titleColor: "#9ba3be",
              bodyColor: "#e8eaf0",
              titleFont: { family: FONT_FAMILY, size: 11 },
              bodyFont: { family: FONT_FAMILY, size: 12 },
              padding: 10,
            },
          },
          scales: {
            x: {
              grid: { display: false },
              border: { color: "transparent" },
              ticks: { color: TICK_COLOR, font: { family: FONT_FAMILY, size: 9 }, maxRotation: 30 },
            },
            y: {
              grid: { color: GRID_COLOR },
              border: { color: "transparent" },
              ticks: { color: TICK_COLOR, font: { family: FONT_FAMILY, size: 10 } },
            },
          },
        },
      });
    }
  }

  onMount(() => buildChart());
  createEffect(() => { if (props.entries) buildChart(); });
  onCleanup(() => chart?.destroy());

  return (
    <div style="position:relative;height:220px;">
      <canvas ref={canvas} style="width:100%;height:100%;" />
    </div>
  );
}
