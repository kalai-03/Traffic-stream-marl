import React, { useRef } from "react";
import { useVideoStreamer } from "../hooks/useVideoStreamer";

const PIPELINE_STAGES = [
  { id: "capture",    label: "Capture",    icon: "◉" },
  { id: "encoding",   label: "Encode",     icon: "⊞" },
  { id: "transmitting", label: "Transmit", icon: "⇢" },
  { id: "buffering",  label: "Buffer",     icon: "⊟" },
  { id: "playing",    label: "Render",     icon: "▣" },
];

export function VideoStreaming({ lanes }) {
  const { file, setFile, streaming, stage, stats, videoRef, startStreaming, stopStreaming, activeLane } = useVideoStreamer(lanes);
  const fileInputRef = useRef(null);

  const handleFile = e => {
    const f = e.target.files[0];
    if (f) setFile(f);
  };

  const stageOrder = ["idle", "reading", "encoding", "transmitting", "buffering", "playing", "completed", "error"];
  const stageIdx = stageOrder.indexOf(stage);

  const pct = stats.chunksTotal > 0 ? Math.round((stats.chunksSent / stats.chunksTotal) * 100) : 0;
  const lossRate = stats.chunksTotal > 0 ? ((stats.chunksDropped / stats.chunksTotal) * 100).toFixed(1) : "0.0";

  return (
    <div className="tab-content" style={{ display: "flex", flexDirection: "column", gap: 16 }}>

      {/* Upload + controls */}
      <div className="glass-card" style={{ padding: "20px" }}>
        <h3 style={{ fontSize: 13, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 2, marginBottom: 16 }}>
          Video Source Control
        </h3>
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
            onChange={handleFile}
            style={{ display: "none" }}
          />
          <button
            onClick={() => fileInputRef.current.click()}
            className="glass"
            style={{
              padding: "8px 16px", fontSize: 12, cursor: "pointer", borderRadius: 8,
              color: "var(--text-secondary)", fontWeight: 600
            }}
          >
            ◉ SELECT TRAFFIC FEED
          </button>
          
          {file && (
            <span style={{ fontSize: 12, color: "var(--primary)", fontFamily: "var(--font-mono)", fontWeight: 700 }}>
              {file.name} ({(file.size / 1e6).toFixed(2)} MB)
            </span>
          )}

          <div style={{ flex: 1 }} />

          <div style={{ display: "flex", gap: 8 }}>
            <button
              onClick={() => file && !streaming && startStreaming(file, activeLane)}
              disabled={!file || (streaming && stage !== "completed")}
              className="glass"
              style={{
                padding: "8px 20px", fontSize: 12, fontWeight: 700, borderRadius: 8,
                cursor: file && (!streaming || stage === "completed") ? "pointer" : "default",
                background: file && (!streaming || stage === "completed") ? "var(--primary-glow)" : "transparent",
                borderColor: file && (!streaming || stage === "completed") ? "var(--primary)" : "var(--border)",
                color: file && (!streaming || stage === "completed") ? "var(--primary)" : "var(--text-muted)",
              }}
            >
              {stage === "completed" ? "↻ RESTART" : "▶ START STREAM"}
            </button>
            {(streaming || stage === "completed") && (
              <button
                onClick={stopStreaming}
                className="glass"
                style={{
                  padding: "8px 20px", fontSize: 12, fontWeight: 700, borderRadius: 8,
                  cursor: "pointer", background: "var(--danger-glow)",
                  borderColor: "var(--danger)", color: "var(--danger)",
                }}
              >
                ■ STOP
              </button>
            )}
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 16 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Pipeline stages */}
          <div className="glass-card" style={{ padding: "20px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              {PIPELINE_STAGES.map((s, i) => {
                const done = stageIdx > i + 1;
                const active = stage === s.id || (s.id === "capture" && stage === "reading");
                const color = done ? "var(--primary)" : active ? activeLane.color : "var(--text-muted)";
                return (
                  <React.Fragment key={s.id}>
                    <div style={{
                      display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
                      padding: "8px", borderRadius: 12, minWidth: 70,
                      background: active ? "var(--bg-active)" : "transparent",
                      border: `1px solid ${active ? activeLane.color + "44" : "transparent"}`,
                      transition: "all 0.3s",
                    }}>
                      <div style={{ fontSize: 24, color, transition: "color 0.3s" }}>{s.icon}</div>
                      <div style={{ fontSize: 10, color, fontWeight: active ? 700 : 500, textTransform: "uppercase" }}>{s.label}</div>
                      {active && <div style={{ width: 4, height: 4, borderRadius: "50%", background: activeLane.color, animation: "pulse-glow 1s infinite" }} />}
                    </div>
                    {i < PIPELINE_STAGES.length - 1 && (
                      <div style={{
                        flex: 1, height: 2, background: done ? "var(--primary)" : "var(--border)",
                        margin: "0 -4px", position: "relative", overflow: "hidden"
                      }}>
                        {active && (
                          <div style={{
                            position: "absolute", top: 0, left: "-100%", width: "100%", height: "100%",
                            background: `linear-gradient(90deg, transparent, ${activeLane.color}, transparent)`,
                            animation: "slide 1.5s linear infinite"
                          }} />
                        )}
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {(streaming || stage === "completed") && (
              <div style={{ marginTop: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--text-muted)", marginBottom: 6 }}>
                  <span>{stage === "completed" ? "TRANSMISSION COMPLETE" : `TRANSMISSION PROGRESS: ${stats.chunksSent} / ${stats.chunksTotal} CHUNKS`}</span>
                  <span className="mono">{pct}%</span>
                </div>
                <div style={{ height: 4, background: "var(--bg-active)", borderRadius: 2, overflow: "hidden" }}>
                  <div style={{ 
                    width: `${pct}%`, height: "100%", background: stage === "completed" ? "var(--primary)" : activeLane.color, 
                    transition: "width 0.3s", boxShadow: `0 0 10px ${activeLane.color}44` 
                  }} />
                </div>
              </div>
            )}
          </div>

          {/* Video Player */}
          <div className="glass-card" style={{ padding: "16px", position: "relative", background: "#000" }}>
            <div style={{ 
              position: "absolute", top: 24, right: 24, zIndex: 10,
              display: "flex", alignItems: "center", gap: 8,
              background: "rgba(0,0,0,0.5)", padding: "4px 12px", borderRadius: 20,
              backdropFilter: "blur(4px)", border: "1px solid rgba(255,255,255,0.1)"
            }}>
              <div style={{ 
                width: 8, height: 8, borderRadius: "50%", 
                background: stage === "playing" ? "var(--primary)" : stage === "completed" ? "var(--primary)" : "var(--text-muted)",
                boxShadow: (stage === "playing" || stage === "completed") ? "0 0 10px var(--primary)" : "none"
              }} />
              <span style={{ fontSize: 10, fontWeight: 700, color: "#fff", textTransform: "uppercase" }}>
                {stage === "playing" ? "Live Stream" : stage === "completed" ? "Render Completed" : stage === "buffering" ? "Buffering" : "Standby"}
              </span>
            </div>
            <video
              ref={videoRef}
              controls={stage === "playing" || stage === "completed"}
              muted
              playsInline
              style={{
                width: "100%", borderRadius: 8, background: "#050505",
                minHeight: 300, display: "block", border: "1px solid var(--border)"
              }}
            />
            
            {/* Render Summary Overlay */}
            {stage === "completed" && (
              <div className="fade-in" style={{
                position: "absolute", top: 16, left: 16, right: 16, bottom: 50,
                background: "rgba(13, 13, 13, 0.95)", backdropFilter: "blur(8px)",
                borderRadius: 8, display: "flex", flexDirection: "column",
                alignItems: "center", justifyContent: "center", padding: "20px",
                border: "1px solid var(--primary-glow)", zIndex: 100
              }}>
                <div style={{ fontSize: 40, color: "var(--primary)", marginBottom: 12 }}>✓</div>
                <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8, color: "#fff" }}>RENDER COMPLETED</h2>
                <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 24, textAlign: "center" }}>
                  The cross-layer adaptive stream has been processed successfully via MARL Agent #{activeLane.id}.
                </p>
                
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, width: "100%", maxWidth: 400 }}>
                  {[
                    { label: "Data Transferred", value: `${(stats.bytesSent / 1e6).toFixed(2)} MB` },
                    { label: "Final Bitrate", value: `${stats.currentBitrate.toFixed(2)} Mbps` },
                    { label: "Total Chunks", value: stats.chunksTotal },
                    { label: "Packet Loss", value: `${((stats.chunksDropped / stats.chunksTotal) * 100).toFixed(1)}%` },
                    { label: "Stall Events", value: stats.stallCount },
                    { label: "Avg Latency", value: `${stats.latencyMs} ms` },
                  ].map(stat => (
                    <div key={stat.label} style={{ background: "var(--bg-active)", padding: "10px", borderRadius: 8, border: "1px solid var(--border)" }}>
                      <div style={{ fontSize: 9, color: "var(--text-muted)", textTransform: "uppercase" }}>{stat.label}</div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)" }}>{stat.value}</div>
                    </div>
                  ))}
                </div>
                
                <button 
                  onClick={() => startStreaming(file, activeLane)}
                  className="glass"
                  style={{ 
                    marginTop: 24, padding: "10px 24px", borderRadius: 20, 
                    background: "var(--primary)", color: "#000", fontWeight: 700,
                    cursor: "pointer", border: "none"
                  }}
                >
                  REPLAY SIMULATION
                </button>
              </div>
            )}

            <div style={{ marginTop: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontSize: 11, color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
                AGENT_{activeLane.id.toString().padStart(2, '0')} // {activeLane.direction} // {activeLane.bitrate}Mbps
              </div>
              <div style={{ fontSize: 10, color: "var(--text-muted)" }}>MSE PIPELINE V2.1 // ENCRYPTED</div>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Metrics */}
          <div className="glass-card" style={{ padding: "20px" }}>
            <h3 style={{ fontSize: 12, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 16 }}>
              Live Network Metrics
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                { label: "Throughput", value: `${stats.currentBitrate.toFixed(2)} Mbps`, color: "var(--secondary)" },
                { label: "ABR Level", value: stats.abrLevel.toUpperCase(), color: stats.abrLevel === "high" ? "var(--primary)" : "var(--accent)" },
                { label: "Packet Loss", value: `${lossRate}%`, color: stats.chunksDropped > 0 ? "var(--danger)" : "var(--primary)" },
                { label: "Jitter Buffer", value: `${stats.bufferLevel}s`, color: stats.bufferLevel > 1 ? "var(--primary)" : "var(--danger)" },
                { label: "Channel Latency", value: `${stats.latencyMs}ms`, color: stats.latencyMs < 50 ? "var(--primary)" : "var(--accent)" },
                { label: "Stall Events", value: stats.stallCount, color: stats.stallCount > 0 ? "var(--danger)" : "var(--text-muted)" },
              ].map(m => (
                <div key={m.label} style={{ 
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  padding: "8px 12px", background: "var(--bg-active)", borderRadius: 8,
                  border: "1px solid rgba(255,255,255,0.03)"
                }}>
                  <span style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 500 }}>{m.label}</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: m.color, fontFamily: "var(--font-mono)" }}>{m.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Event Log */}
          <div className="glass-card" style={{ padding: "20px", flex: 1, display: "flex", flexDirection: "column" }}>
            <h3 style={{ fontSize: 12, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 12 }}>
              Pipeline Event Log
            </h3>
            <div style={{
              flex: 1, overflowY: "auto", display: "flex", flexDirection: "column-reverse",
              gap: 6, maxHeight: 300, paddingRight: 8
            }}>
              {stats.pipelineLog.length === 0 ? (
                <div style={{ fontSize: 11, color: "var(--text-muted)", textAlign: "center", marginTop: 40 }}>
                  Initialize stream to view events
                </div>
              ) : (
                [...stats.pipelineLog].reverse().map((entry, i) => (
                  <div key={i} style={{ 
                    fontSize: 10, padding: "6px 10px", background: "rgba(255,255,255,0.02)", 
                    borderRadius: 6, borderLeft: `2px solid ${entry.color}`
                  }}>
                    <span style={{ color: "var(--text-muted)", fontFamily: "var(--font-mono)", marginRight: 8 }}>
                      {new Date(entry.ts).toLocaleTimeString([], { hour12: false })}
                    </span>
                    <span style={{ color: "var(--text-primary)" }}>{entry.msg}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes slide { from { left: -100% } to { left: 100% } }
      `}</style>
    </div>
  );
}
