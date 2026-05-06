// src/components/KpiCard.tsx
import styles from "./KpiCard.module.css";

interface Props {
  label: string;
  value: string | number;
  unit?: string;
  accent?: "orange" | "green" | "blue" | "purple" | "red" | "gray";
  icon?: string;
}

const accentMap: Record<string, { color: string; glow: string; iconBg: string }> = {
  orange: { color: "#f5a623", glow: "rgba(245,166,35,0.08)",  iconBg: "rgba(245,166,35,0.12)" },
  green:  { color: "#22c55e", glow: "rgba(34,197,94,0.08)",   iconBg: "rgba(34,197,94,0.12)"  },
  blue:   { color: "#3b82f6", glow: "rgba(59,130,246,0.08)",  iconBg: "rgba(59,130,246,0.12)" },
  purple: { color: "#a855f7", glow: "rgba(168,85,247,0.08)",  iconBg: "rgba(168,85,247,0.12)" },
  red:    { color: "#ef4444", glow: "rgba(239,68,68,0.08)",   iconBg: "rgba(239,68,68,0.12)"  },
  gray:   { color: "#6b7280", glow: "rgba(107,114,128,0.08)", iconBg: "rgba(107,114,128,0.12)"},
};

const iconMap: Record<string, string> = {
  orange: "◎", green: "▲", blue: "◈", purple: "⬡", red: "⚠", gray: "▣",
};

export default function KpiCard(props: Props) {
  const cfg = () => accentMap[props.accent ?? "gray"];

  return (
    <div
      class={styles.card}
      style={{
        "--accent-color": cfg().color,
        "--glow-color": cfg().glow,
        "--icon-bg": cfg().iconBg,
      } as any}
    >
      <div class={styles.iconRow}>
        <div class={styles.iconBox}>
          {props.icon ?? iconMap[props.accent ?? "gray"]}
        </div>
      </div>
      <div class={styles.label}>{props.label}</div>
      <div class={styles.value}>
        {props.value}
        {props.unit && <span class={styles.unit}>{props.unit}</span>}
      </div>
    </div>
  );
}
