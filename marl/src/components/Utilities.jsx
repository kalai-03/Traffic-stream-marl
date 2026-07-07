import React from "react";

export function SparkLine({ data, color, height = 40 }) {
  if (!data || data.length < 2) return <svg width="100%" height={height} />;
  
  const mn = Math.min(...data);
  const mx = Math.max(...data);
  const rng = mx - mn || 1;
  const w = 200; // Fixed viewBox width for consistency
  const h = height;
  
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - mn) / rng) * (h - 8) - 4;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");

  return (
    <svg width="100%" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ display: "block" }}>
      <defs>
        <linearGradient id={`grad-${color.replace('#','')}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" style={{ stopColor: color, stopOpacity: 0.3 }} />
          <stop offset="100%" style={{ stopColor: color, stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      <path
        d={`M 0 ${h} L ${pts} L ${w} ${h} Z`}
        fill={`url(#grad-${color.replace('#','')})`}
        stroke="none"
      />
      <polyline 
        points={pts} 
        fill="none" 
        stroke={color} 
        strokeWidth="2" 
        strokeLinejoin="round" 
        strokeLinecap="round"
        style={{ filter: `drop-shadow(0 0 4px ${color}44)` }}
      />
    </svg>
  );
}

export function GaugeBar({ value, max, color, label, unit = "" }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--text-secondary)", marginBottom: 4 }}>
        <span style={{ fontWeight: 500 }}>{label}</span>
        <span style={{ color: "var(--text-primary)", fontFamily: "var(--font-mono)" }}>
          {typeof value === "number" ? (value.toFixed ? value.toFixed(1) : value) : value}{unit}
        </span>
      </div>
      <div style={{ height: 6, borderRadius: 3, background: "rgba(255,255,255,0.05)", overflow: "hidden", border: "1px solid rgba(255,255,255,0.05)" }}>
        <div 
          style={{ 
            width: `${pct}%`, 
            height: "100%", 
            background: `linear-gradient(90deg, ${color}88, ${color})`, 
            borderRadius: 3, 
            transition: "width 0.8s cubic-bezier(0.4, 0, 0.2, 1)",
            boxShadow: `0 0 10px ${color}44`
          }} 
        />
      </div>
    </div>
  );
}

export function SignalLight({ green }) {
  return (
    <div style={{ 
      display: "flex", 
      flexDirection: "column", 
      gap: 6, 
      alignItems: "center",
      background: "rgba(0,0,0,0.3)",
      padding: "6px 4px",
      borderRadius: 10,
      border: "1px solid rgba(255,255,255,0.05)"
    }}>
      <div style={{ 
        width: 14, height: 14, borderRadius: "50%", 
        background: green ? "#111" : "var(--danger)", 
        boxShadow: green ? "none" : "0 0 12px var(--danger)",
        transition: "all 0.3s ease"
      }} />
      <div style={{ 
        width: 14, height: 14, borderRadius: "50%", 
        background: green ? "var(--primary)" : "#111", 
        boxShadow: green ? "0 0 12px var(--primary)" : "none",
        transition: "all 0.3s ease"
      }} />
    </div>
  );
}
