import { useState, useEffect, useRef, useCallback } from "react";

const LANE_CONFIGS = [
  { id: 1, name: "North Gateway", direction: "North", color: "#27ae60" },
  { id: 2, name: "East Junction",  direction: "East",  color: "#378ADD" },
  { id: 3, name: "South Corridor", direction: "South", color: "#f39c12" },
  { id: 4, name: "West Bypass",   direction: "West",  color: "#9C4FB5" },
];

function randBetween(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }
function clamp(v, lo, hi) { return Math.min(Math.max(v, lo), hi); }

function calcGreenTime(count) {
  if (count > 25) return 90;
  if (count >= 20) return 60;
  if (count >= 10) return 45;
  return 30;
}

function initLane(cfg) {
  const count = randBetween(5, 40);
  return {
    ...cfg,
    vehicleCount: count,
    greenTime: calcGreenTime(count),
    isGreen: false,
    bitrate: randBetween(2, 8),
    psnr: randBetween(28, 38),
    ssim: +(Math.random() * 0.2 + 0.78).toFixed(3),
    packetLoss: +(Math.random() * 5).toFixed(2),
    latency: randBetween(15, 80),
    bandwidth: randBetween(4, 12),
    signalStrength: randBetween(55, 95),
    qoe: randBetween(60, 95),
    reward: -(randBetween(200, 800)),
    episode: 0,
    history: [],
    agentState: "exploring",
  };
}

function stepLane(lane, isGreen, episode) {
  const delta = randBetween(-5, 8);
  const newCount = clamp(lane.vehicleCount + delta, 0, 60);
  const bitrateAdj = isGreen ? clamp(lane.bitrate + randBetween(-1, 2), 1, 12) : clamp(lane.bitrate - randBetween(0, 1), 1, 12);
  const psnrAdj = clamp(lane.psnr + (isGreen ? randBetween(0, 2) : randBetween(-2, 0)), 20, 45);
  const ssimAdj = clamp(+(lane.ssim + (isGreen ? 0.01 : -0.01) + (Math.random() - 0.5) * 0.02).toFixed(3), 0.5, 0.99);
  const lossAdj = clamp(+(lane.packetLoss + (isGreen ? -0.3 : 0.4) + (Math.random() - 0.5) * 0.5).toFixed(2), 0, 15);
  const latAdj = clamp(lane.latency + (isGreen ? -3 : 5) + randBetween(-5, 5), 5, 200);
  const bwAdj = clamp(lane.bandwidth + randBetween(-1, 2), 2, 20);
  const sigAdj = clamp(lane.signalStrength + randBetween(-3, 3), 20, 100);
  const qoeAdj = clamp(lane.qoe + (isGreen ? randBetween(1, 4) : randBetween(-3, 0)), 10, 100);
  const reward = -(newCount * 5 + latAdj * 2 + lossAdj * 10);
  const hist = [...lane.history.slice(-49), reward];
  const agentState = episode < 20 ? "exploring" : episode < 60 ? "learning" : "optimized";
  
  return {
    ...lane,
    vehicleCount: newCount,
    greenTime: calcGreenTime(newCount),
    isGreen,
    bitrate: bitrateAdj,
    psnr: psnrAdj,
    ssim: ssimAdj,
    packetLoss: lossAdj,
    latency: latAdj,
    bandwidth: bwAdj,
    signalStrength: sigAdj,
    qoe: qoeAdj,
    reward,
    episode,
    history: hist,
    agentState,
  };
}

export function useMarlSimulation(initialSpeed = 1500) {
  const [lanes, setLanes] = useState(() => LANE_CONFIGS.map(initLane));
  const [episode, setEpisode] = useState(0);
  const [running, setRunning] = useState(true);
  const [speed, setSpeed] = useState(initialSpeed);
  const [totalEpisodes, setTotalEpisodes] = useState(0);
  const [globalRewardHistory, setGlobalRewardHistory] = useState([]);
  const tickRef = useRef(null);

  const tick = useCallback(() => {
    setEpisode(ep => {
      const nextEp = ep + 1;
      setLanes(prev => {
        const sorted = [...prev].sort((a, b) => b.vehicleCount - a.vehicleCount);
        const greenId = sorted[0].id;
        return prev.map(lane => stepLane(lane, lane.id === greenId, nextEp));
      });
      setTotalEpisodes(t => t + 1);
      setGlobalRewardHistory(h => {
        const r = -(randBetween(150, 800));
        return [...h.slice(-80), r];
      });
      return nextEp;
    });
  }, []);

  useEffect(() => {
    if (running) {
      tickRef.current = setInterval(tick, speed);
    }
    return () => clearInterval(tickRef.current);
  }, [running, speed, tick]);

  const sortedLanes = [...lanes].sort((a, b) => b.vehicleCount - a.vehicleCount);
  const greenLane = sortedLanes[0];
  const totalVehicles = lanes.reduce((s, l) => s + l.vehicleCount, 0);
  const avgQoE = (lanes.reduce((s, l) => s + l.qoe, 0) / lanes.length).toFixed(0);
  const avgLatency = (lanes.reduce((s, l) => s + l.latency, 0) / lanes.length).toFixed(0);
  const avgPSNR = (lanes.reduce((s, l) => s + l.psnr, 0) / lanes.length).toFixed(1);

  return {
    lanes,
    sortedLanes,
    greenLane,
    episode,
    running,
    setRunning,
    speed,
    setSpeed,
    totalEpisodes,
    globalRewardHistory,
    metrics: {
      totalVehicles,
      avgQoE,
      avgLatency,
      avgPSNR
    }
  };
}
