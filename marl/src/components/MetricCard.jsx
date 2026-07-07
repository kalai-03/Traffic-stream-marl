import React from "react";

export function MetricCard({ label, value, unit, color = "var(--text-primary)", sub }) {
  return (
    <div className="glass-card" style={{ padding: "16px 20px" }}>
      <div style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 600 }}>
        {label}
      </div>
      <div style={{ fontSize: 24, fontWeight: 700, color, lineHeight: 1.2, marginTop: 6, fontFamily: "var(--font-heading)" }}>
        {value}
        <span style={{ fontSize: 12, fontWeight: 500, color: "var(--text-muted)", marginLeft: 4, textTransform: "none" }}>{unit}</span>
      </div>
      {sub && <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4 }}>{sub}</div>}
    </div>
  );
}
