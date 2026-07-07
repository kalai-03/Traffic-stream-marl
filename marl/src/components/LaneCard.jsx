import React from "react";
import { SignalLight, GaugeBar, SparkLine } from "./Utilities";

export function LaneCard({ lane, rank }) {
  const isBest = rank === 1;
  const borderColor = lane.isGreen ? "var(--primary)" : "var(--border)";
  
  return (
    <div className="glass-card" style={{ 
      padding: "20px", 
      display: "flex", 
      flexDirection: "column", 
      gap: 16,
      borderTop: `4px solid ${lane.color}`,
      position: "relative"
    }}>
      {isBest && (
        <div style={{ 
          position: "absolute", top: -10, right: 10, 
          background: "var(--accent)", color: "#000", 
          fontSize: 10, fontWeight: 800, padding: "2px 8px", 
          borderRadius: 4, textTransform: "uppercase" 
        }}>
          Priority Lane
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h3 style={{ fontSize: 16, color: "var(--text-primary)", fontWeight: 700 }}>{lane.name}</h3>
          <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>
            <span style={{ color: lane.color }}>{lane.direction}</span> • Agent #{lane.id}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: "var(--text-primary)", lineHeight: 1 }}>{lane.vehicleCount}</div>
            <div style={{ fontSize: 10, color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 600 }}>vehicles</div>
          </div>
          <SignalLight green={lane.isGreen} />
        </div>
      </div>

      <div style={{ 
        background: lane.isGreen ? "rgba(39, 174, 96, 0.05)" : "rgba(255,255,255,0.02)", 
        borderRadius: 8, padding: "12px", 
        display: "flex", justifyContent: "space-between", alignItems: "center",
        border: `1px solid ${lane.isGreen ? "rgba(39, 174, 96, 0.2)" : "rgba(255,255,255,0.05)"}`
      }}>
        <div>
          <div style={{ fontSize: 10, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 1 }}>current signal</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: lane.isGreen ? "var(--primary)" : "var(--danger)", marginTop: 2 }}>
            {lane.isGreen ? `GREEN (${lane.greenTime}s remaining)` : "RED SIGNAL"}
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 10, color: "var(--text-muted)", textTransform: "uppercase" }}>congestion rank</div>
          <div style={{ fontSize: 20, fontWeight: 800, color: isBest ? "var(--accent)" : "var(--text-muted)" }}>#{rank}</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        {[
          { label: "PSNR", value: `${lane.psnr.toFixed(1)} dB`, color: lane.psnr > 33 ? "var(--primary)" : "var(--accent)" },
          { label: "Bitrate", value: `${lane.bitrate} Mbps`, color: "var(--secondary)" },
          { label: "Latency", value: `${lane.latency} ms`, color: lane.latency < 50 ? "var(--primary)" : "var(--danger)" },
          { label: "SSIM", value: lane.ssim.toFixed(3), color: "var(--purple)" },
        ].map(m => (
          <div key={m.label} style={{ background: "rgba(255,255,255,0.03)", borderRadius: 8, padding: "8px 12px", border: "1px solid rgba(255,255,255,0.05)" }}>
            <div style={{ fontSize: 10, color: "var(--text-muted)", textTransform: "uppercase" }}>{m.label}</div>
            <div style={{ fontSize: 15, fontWeight: 700, color: m.color, marginTop: 2 }}>{m.value}</div>
          </div>
        ))}
      </div>

      <div>
        <GaugeBar value={lane.qoe} max={100} color="var(--primary)" label="QoE Performance" unit="%" />
        <GaugeBar value={lane.packetLoss} max={15} color="var(--danger)" label="Packet Loss Rate" unit="%" />
      </div>

      <div style={{ borderTop: "1px solid var(--border)", paddingTop: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <div style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 600 }}>Agent Reward Convergence</div>
          <div style={{ fontSize: 10, color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>EP {lane.episode}</div>
        </div>
        <SparkLine data={lane.history} color={lane.color} height={50} />
      </div>
    </div>
  );
}
