import React from "react";

export function CrossLayerPanel({ lanes }) {
  const avg = key => (lanes.reduce((s, l) => s + l[key], 0) / lanes.length);
  
  const layers = [
    { 
      layer: "Application Layer", 
      icon: "Adaptive Encoding",
      metrics: [
        { label: "Avg Bitrate", value: `${avg("bitrate").toFixed(1)} Mbps` },
        { label: "Avg PSNR", value: `${avg("psnr").toFixed(1)} dB` }
      ],
      color: "var(--secondary)" 
    },
    { 
      layer: "Transport Layer", 
      icon: "Congestion Control",
      metrics: [
        { label: "Avg Latency", value: `${avg("latency").toFixed(0)} ms` },
        { label: "Avg Loss", value: `${avg("packetLoss").toFixed(2)}%` }
      ],
      color: "var(--primary)" 
    },
    { 
      layer: "MAC / Network Layer", 
      icon: "Resource Allocation",
      metrics: [
        { label: "Avg Bandwidth", value: `${avg("bandwidth").toFixed(1)} Mbps` },
        { label: "Avg QoE", value: `${avg("qoe").toFixed(0)}%` }
      ],
      color: "var(--accent)" 
    },
    { 
      layer: "Physical Layer", 
      icon: "Signal Processing",
      metrics: [
        { label: "Signal Strength", value: `${avg("signalStrength").toFixed(0)}%` },
        { label: "SSIM Index", value: avg("ssim").toFixed(3) }
      ],
      color: "var(--purple)" 
    },
  ];

  return (
    <div className="glass-card" style={{ padding: "20px" }}>
      <h3 style={{ fontSize: 13, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 2, marginBottom: 20 }}>
        Cross-Layer Optimization State
      </h3>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {layers.map(r => (
          <div key={r.layer} className="fade-in" style={{ 
            display: "flex", alignItems: "center", gap: 16, 
            background: "rgba(255,255,255,0.02)", padding: "12px 16px", borderRadius: 12,
            border: "1px solid rgba(255,255,255,0.05)"
          }}>
            <div style={{ width: 4, height: 40, background: r.color, borderRadius: 4, boxShadow: `0 0 10px ${r.color}66` }} />
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <div style={{ fontSize: 13, color: r.color, fontWeight: 700 }}>{r.layer}</div>
                <div style={{ fontSize: 10, color: "var(--text-muted)", fontWeight: 500 }}>{r.icon}</div>
              </div>
              <div style={{ display: "flex", gap: 16, marginTop: 4 }}>
                {r.metrics.map(m => (
                  <div key={m.label} style={{ fontSize: 11, fontFamily: "var(--font-mono)" }}>
                    <span style={{ color: "var(--text-muted)" }}>{m.label}: </span>
                    <span style={{ color: "var(--text-primary)" }}>{m.value}</span>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ 
              width: 10, height: 10, borderRadius: "50%", 
              background: "var(--primary)", 
              boxShadow: "0 0 10px var(--primary)",
              animation: "pulse-glow 2s infinite"
            }} />
          </div>
        ))}
      </div>
      <div style={{ marginTop: 20, padding: "12px", background: "rgba(255,255,255,0.03)", borderRadius: 8, fontSize: 11, color: "var(--text-muted)", lineHeight: 1.6 }}>
        <span style={{ color: "var(--primary)" }}>●</span> Real-time parameter exchange active across all layers. <br/>
        <span style={{ color: "var(--secondary)" }}>●</span> MAPPO agents optimizing joint utility function.
      </div>
    </div>
  );
}
