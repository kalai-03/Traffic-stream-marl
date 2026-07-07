import { useState } from "react";
import { MetricCard } from "./components/MetricCard";
import { LaneCard } from "./components/LaneCard";
import { VideoStreaming } from "./components/VideoStreaming";
import { CrossLayerPanel } from "./components/CrossLayerPanel";
import { SparkLine } from "./components/Utilities";
import { useMarlSimulation } from "./hooks/useMarlSimulation";

export default function App() {
  const {
    lanes, sortedLanes, greenLane, episode, running, setRunning,
    speed, setSpeed, totalEpisodes, globalRewardHistory, metrics
  } = useMarlSimulation();

  const [activeTab, setTab] = useState("dashboard");

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <header className="glass" style={{
        position: "sticky", top: 0, zIndex: 100,
        padding: "16px 24px", borderBottom: "1px solid var(--border)",
        display: "flex", justifyContent: "space-between", alignItems: "center"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 32, height: 32, background: "var(--primary)",
            borderRadius: 8, display: "flex", alignItems: "center",
            justifyContent: "center", boxShadow: "0 0 20px var(--primary-glow)"
          }}>
            <span style={{ color: "#000", fontWeight: 800, fontSize: 18 }}>◈</span>
          </div>
          <div>
            <h1 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>MARL Traffic Monitor</h1>
            <p style={{ fontSize: 10, color: "var(--text-muted)", letterSpacing: 0.5, fontWeight: 500, textTransform: "uppercase" }}>
             Cross-Layer Adaptive Streaming
            </p>
          </div>
        </div>

        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <div className="mono" style={{ fontSize: 12, background: "rgba(255,255,255,0.05)", padding: "4px 12px", borderRadius: 6, border: "1px solid var(--border)" }}>
            EPISODE <span style={{ color: "var(--primary)", fontWeight: 700 }}>{episode.toString().padStart(4, '0')}</span>
          </div>

          <div style={{ height: 24, width: 1, background: "var(--border)" }} />

          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <select
              value={speed}
              onChange={e => setSpeed(+e.target.value)}
              style={{
                background: "var(--bg-surface)", border: "1px solid var(--border)",
                color: "var(--text-primary)", borderRadius: 6, padding: "4px 8px",
                fontSize: 12, fontFamily: "var(--font-mono)", cursor: "pointer"
              }}
            >
              <option value={500}>Fast (0.5s)</option>
              <option value={1500}>Normal (1.5s)</option>
              <option value={3000}>Slow (3.0s)</option>
            </select>

            <button
              onClick={() => setRunning(r => !r)}
              style={{
                background: running ? "var(--danger-glow)" : "var(--primary-glow)",
                border: `1px solid ${running ? "var(--danger)" : "var(--primary)"}`,
                color: running ? "var(--danger)" : "var(--primary)",
                borderRadius: 6, padding: "4px 16px", fontSize: 12, fontWeight: 700,
                cursor: "pointer", transition: "all 0.3s ease"
              }}
            >
              {running ? "⏹ PAUSE" : "▶ RESUME"}
            </button>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="glass" style={{
        padding: "0 24px", borderBottom: "1px solid var(--border)",
        display: "flex", gap: 8
      }}>
        {["dashboard", "video feeds", "agents", "performance"].map(tab => (
          <button
            key={tab}
            onClick={() => setTab(tab)}
            style={{
              background: "none", border: "none",
              borderBottom: `2px solid ${activeTab === tab ? "var(--primary)" : "transparent"}`,
              color: activeTab === tab ? "var(--primary)" : "var(--text-muted)",
              padding: "12px 16px", cursor: "pointer",
              fontSize: 12, fontWeight: 700, textTransform: "uppercase",
              letterSpacing: 1, transition: "all 0.3s ease"
            }}
          >
            {tab}
          </button>
        ))}
      </nav>

      {/* Main Content Area */}
      <main style={{ flex: 1, padding: "24px", maxWidth: 1400, margin: "0 auto", width: "100%" }}>

        {activeTab === "dashboard" && (
          <div className="tab-content" style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            {/* Top KPIs */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16 }}>
              <MetricCard label="Total Vehicle Density" value={metrics.totalVehicles} unit="Units" sub="Aggregated across network" />
              <MetricCard label="System-wide QoE" value={metrics.avgQoE} unit="%" color="var(--primary)" sub="Quality of Experience" />
              <MetricCard label="Mean Latency" value={metrics.avgLatency} unit="ms" color={metrics.avgLatency < 50 ? "var(--primary)" : "var(--accent)"} sub="End-to-end delay" />
              <MetricCard label="Video Quality" value={metrics.avgPSNR} unit="dB" color="var(--secondary)" sub="Average PSNR" />
              <MetricCard label="Active Signal" value={greenLane.name} unit="" color={greenLane.color} sub="Green phase active" />
              <MetricCard label="Training Progress" value={totalEpisodes} unit="Steps" color="var(--purple)" sub="Total MARL episodes" />
            </div>

            {/* Lane Details */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 16 }}>
              {sortedLanes.map((lane, i) => <LaneCard key={lane.id} lane={lane} rank={i + 1} />)}
            </div>

            {/* Global Charts */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1.5fr", gap: 16 }}>
              <CrossLayerPanel lanes={lanes} />
              <div className="glass-card" style={{ padding: "20px" }}>
                <h3 style={{ fontSize: 13, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 2, marginBottom: 16 }}>
                  Network Reward Convergence
                </h3>
                <div style={{ height: 160, background: "rgba(0,0,0,0.2)", borderRadius: 12, padding: "16px", border: "1px solid var(--border)" }}>
                  <SparkLine data={globalRewardHistory} color="var(--accent)" height={120} />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, fontSize: 11, color: "var(--text-muted)" }}>
                  <span>Q-Learning Optimization Path</span>
                  <span className="mono">LAST 80 STEPS</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "video feeds" && (
          <VideoStreaming lanes={lanes} />
        )}

        {activeTab === "agents" && (
          <div className="tab-content" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {lanes.map(lane => (
              <div key={lane.id} className="glass-card" style={{ padding: "24px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                  <div>
                    <h3 style={{ fontSize: 18, color: lane.color }}>Agent_{lane.id.toString().padStart(2, '0')} Config</h3>
                    <p style={{ fontSize: 12, color: "var(--text-muted)" }}>Multi-Agent Proximal Policy Optimization (MAPPO)</p>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    {["DQN", "PPO", "MAPPO"].map(alg => (
                      <div key={alg} style={{
                        background: alg === "MAPPO" ? "var(--primary-glow)" : "rgba(255,255,255,0.05)",
                        border: `1px solid ${alg === "MAPPO" ? "var(--primary)" : "var(--border)"}`,
                        color: alg === "MAPPO" ? "var(--primary)" : "var(--text-muted)",
                        fontSize: 10, fontWeight: 800, padding: "4px 10px", borderRadius: 4
                      }}>{alg}</div>
                    ))}
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
                  {[
                    { label: "Policy State", value: lane.agentState, color: "var(--accent)" },
                    { label: "Reward Signal", value: lane.reward.toFixed(2), color: lane.reward > -400 ? "var(--primary)" : "var(--danger)" },
                    { label: "Exploration Rate (ε)", value: lane.agentState === "optimized" ? "0.05" : "0.45", color: "var(--secondary)" },
                    { label: "Action Space", value: "Cont (Bitrate, Pwr)", color: "var(--purple)" },
                  ].map(stat => (
                    <div key={stat.label} style={{ background: "rgba(255,255,255,0.02)", padding: "12px", borderRadius: 12, border: "1px solid var(--border)" }}>
                      <div style={{ fontSize: 10, color: "var(--text-muted)", textTransform: "uppercase" }}>{stat.label}</div>
                      <div style={{ fontSize: 16, fontWeight: 700, color: stat.color, marginTop: 4 }}>{stat.value}</div>
                    </div>
                  ))}
                </div>

                <div style={{ marginTop: 24 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                    <span style={{ fontSize: 12, fontWeight: 600 }}>Local Utility History</span>
                    <span className="mono" style={{ fontSize: 11, color: "var(--text-muted)" }}>GAMMA: 0.99</span>
                  </div>
                  <SparkLine data={lane.history} color={lane.color} height={60} />
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "performance" && (
          <div className="tab-content" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div className="glass-card" style={{ padding: "24px" }}>
              <h3 style={{ fontSize: 16, marginBottom: 20 }}>Comparative Performance Analysis</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {[
                  { metric: "Video Fidelity (PSNR)", marl: metrics.avgPSNR, baseline: (metrics.avgPSNR - 4.8).toFixed(1), unit: "dB", better: "higher" },
                  { metric: "E2E Latency", marl: metrics.avgLatency, baseline: Math.round(+metrics.avgLatency * 1.8), unit: "ms", better: "lower" },
                  { metric: "Throughput Efficiency", marl: "94.2", baseline: "72.4", unit: "%", better: "higher" },
                  { metric: "Packet Loss Rate", marl: (lanes.reduce((s, l) => s + l.packetLoss, 0) / lanes.length).toFixed(2), baseline: ((lanes.reduce((s, l) => s + l.packetLoss, 0) / lanes.length) * 2.5).toFixed(2), unit: "%", better: "lower" },
                ].map(row => (
                  <div key={row.metric} style={{ display: "flex", alignItems: "center", gap: 24, padding: "16px 0", borderBottom: "1px solid var(--border)" }}>
                    <div style={{ width: 220, fontSize: 14, fontWeight: 500, color: "var(--text-secondary)" }}>{row.metric}</div>
                    <div style={{ flex: 1, display: "flex", gap: 12, alignItems: "center" }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 10, color: "var(--primary)", fontWeight: 700, marginBottom: 4 }}>MARL OPTIMIZED</div>
                        <div style={{ height: 12, background: "rgba(255,255,255,0.05)", borderRadius: 6, overflow: "hidden" }}>
                          <div style={{ width: "100%", height: "100%", background: "var(--primary)", boxShadow: "0 0 10px var(--primary-glow)" }} />
                        </div>
                      </div>
                      <div style={{ fontSize: 18, fontWeight: 800, color: "var(--primary)", width: 60 }}>{row.marl}</div>

                      <div style={{ width: 1, height: 40, background: "var(--border)" }} />

                      <div style={{ flex: 0.7 }}>
                        <div style={{ fontSize: 10, color: "var(--danger)", fontWeight: 700, marginBottom: 4 }}>BASELINE</div>
                        <div style={{ height: 12, background: "rgba(255,255,255,0.05)", borderRadius: 6, overflow: "hidden" }}>
                          <div style={{ width: "70%", height: "100%", background: "var(--danger-glow)" }} />
                        </div>
                      </div>
                      <div style={{ fontSize: 18, fontWeight: 800, color: "var(--danger)", width: 60 }}>{row.baseline}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="glass" style={{ padding: "12px 24px", borderTop: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontSize: 10, color: "var(--text-muted)", letterSpacing: 1 }}>
          MARL • MADQN • MAPPO • YOLOv8 • CROSS-LAYER ADAPTIVE STREAMING
        </div>
        <div style={{ fontSize: 10, color: "var(--text-muted)", fontWeight: 600 }}>
          PMC TECH • AJEETHA K • 610824MCS002
        </div>
      </footer>
    </div>
  );
}
