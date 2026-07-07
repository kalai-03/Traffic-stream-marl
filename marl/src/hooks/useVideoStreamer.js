import { useState, useRef, useCallback } from "react";

const CHUNK_SIZE = 256 * 1024; // 256 KB per "packet"

export function useVideoStreamer(lanes) {
  const [file, setFile] = useState(null);
  const [streaming, setStreaming] = useState(false);
  const [stage, setStage] = useState("idle"); // idle | reading | encoding | transmitting | buffering | playing | completed | error
  const [stats, setStats] = useState({
    chunksTotal: 0, chunksSent: 0, chunksDropped: 0,
    bytesSent: 0, bufferLevel: 0, currentBitrate: 0,
    latencyMs: 0, stallCount: 0, abrLevel: "high",
    pipelineLog: [],
  });
  
  const videoRef = useRef(null);
  const msRef = useRef(null);
  const sbRef = useRef(null);
  const chunkQueueRef = useRef([]);
  const appendingRef = useRef(false);
  const abortRef = useRef(false);
  const fileDataRef = useRef(null);

  // pick the "green" lane as the active MARL agent controlling this stream
  const activeLane = lanes.find(l => l.isGreen) || lanes[0];

  const log = useCallback((msg, color = "#aaa") => {
    setStats(s => ({
      ...s,
      pipelineLog: [...s.pipelineLog.slice(-30), { ts: Date.now(), msg, color }],
    }));
  }, []);

  // Append next chunk from queue into SourceBuffer
  const flushQueue = useCallback(() => {
    if (!sbRef.current || appendingRef.current || chunkQueueRef.current.length === 0) return;
    if (sbRef.current.updating) return;
    const chunk = chunkQueueRef.current.shift();
    try {
      appendingRef.current = true;
      sbRef.current.appendBuffer(chunk);
    } catch (e) {
      appendingRef.current = false;
    }
  }, []);

  const simulatePipelineStats = useCallback((totalChunks, lane) => {
    let i = 0;
    const iv = setInterval(() => {
      if (i >= 10) { clearInterval(iv); return; }
      setStats(s => ({
        ...s,
        chunksSent: Math.round((i / 10) * totalChunks),
        bytesSent: Math.round((i / 10) * totalChunks * CHUNK_SIZE),
        currentBitrate: lane.bitrate * (0.7 + Math.random() * 0.3),
        abrLevel: "high",
      }));
      i++;
    }, 400);
  }, []);

  const startStreaming = useCallback(async (videoFile, lane) => {
    if (!videoFile || !videoRef.current) return;
    abortRef.current = false;
    setStreaming(true);
    setStage("reading");
    log("▶ Reading video file...", "var(--primary)");

    // Read entire file as ArrayBuffer
    const arrayBuf = await new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onload = e => res(e.target.result);
      fr.onerror = rej;
      fr.readAsArrayBuffer(videoFile);
    });
    fileDataRef.current = arrayBuf;

    const totalBytes = arrayBuf.byteLength;
    const chunks = [];
    for (let offset = 0; offset < totalBytes; offset += CHUNK_SIZE) {
      chunks.push(arrayBuf.slice(offset, offset + CHUNK_SIZE));
    }
    log(`◉ Captured: ${(totalBytes / 1e6).toFixed(2)} MB → ${chunks.length} chunks`, "var(--primary)");
    setStats(s => ({ ...s, chunksTotal: chunks.length }));

    // Detect MIME type
    const ext = videoFile.name.split(".").pop().toLowerCase();
    const mimeMap = {
      mp4: 'video/mp4; codecs="avc1.42E01E, mp4a.40.2"',
      webm: 'video/webm; codecs="vp8, vorbis"',
      ogg: 'video/ogg; codecs="theora, vorbis"',
    };
    const mime = mimeMap[ext] || 'video/mp4; codecs="avc1.42E01E, mp4a.40.2"';

    // Try MSE path; fall back to direct object URL if not supported
    const mseSupported = window.MediaSource && MediaSource.isTypeSupported(mime);

    if (!mseSupported) {
      log("⊟ MSE not supported for this codec — using direct play fallback", "var(--accent)");
      const url = URL.createObjectURL(videoFile);
      videoRef.current.src = url;
      videoRef.current.play().catch(() => {});
      setStage("playing");
      setStreaming(false);
      simulatePipelineStats(chunks.length, lane);
      return;
    }

    // MSE path
    setStage("encoding");
    log(`⊞ Encoding pipeline: ${mime.includes("webm") ? "VP8" : "H.264"} | ABR: ${lane.bitrate}Mbps`, "var(--secondary)");

    const ms = new MediaSource();
    msRef.current = ms;
    const objectUrl = URL.createObjectURL(ms);
    videoRef.current.src = objectUrl;

    await new Promise(res => { ms.addEventListener("sourceopen", res, { once: true }); });

    let sb;
    try {
      sb = ms.addSourceBuffer(mime);
    } catch (e) {
      log(`⚠ SourceBuffer error: ${e.message}`, "var(--danger)");
      const url = URL.createObjectURL(videoFile);
      videoRef.current.src = url;
      videoRef.current.play().catch(() => {});
      setStage("playing");
      setStreaming(false);
      simulatePipelineStats(chunks.length, lane);
      return;
    }
    sbRef.current = sb;
    chunkQueueRef.current = [];

    sb.addEventListener("updateend", () => {
      appendingRef.current = false;
      flushQueue();
      if (videoRef.current && sb.buffered.length > 0) {
        const buffered = sb.buffered.end(sb.buffered.length - 1) - (videoRef.current.currentTime || 0);
        setStats(s => ({ ...s, bufferLevel: Math.max(0, +buffered.toFixed(1)) }));
      }
    });

    setStage("transmitting");
    log("⇢ Transmitting chunks over simulated 5G/LTE channel...", "var(--purple)");

    let chunksSent = 0, chunksDropped = 0, bytesSent = 0;
    const t0 = Date.now();

    for (let i = 0; i < chunks.length; i++) {
      if (abortRef.current) break;

      const delay = Math.max(5, lane.latency * 0.3 + Math.random() * 20);
      await new Promise(r => setTimeout(r, delay));

      const lost = Math.random() * 100 < lane.packetLoss;
      if (lost) {
        chunksDropped++;
        log(`✗ Chunk ${i + 1} dropped (loss=${lane.packetLoss}%)`, "var(--danger)");
        setStats(s => ({ ...s, chunksDropped, stallCount: s.stallCount + 1 }));
        continue;
      }

      chunkQueueRef.current.push(chunks[i]);
      chunksSent++;
      bytesSent += chunks[i].byteLength;

      const elapsed = (Date.now() - t0) / 1000;
      const currentBitrate = elapsed > 0 ? +((bytesSent * 8) / elapsed / 1e6).toFixed(2) : 0;
      const abrLevel = currentBitrate > lane.bitrate * 0.8 ? "high" : currentBitrate > lane.bitrate * 0.4 ? "med" : "low";

      setStats(s => ({
        ...s, chunksSent, chunksDropped, bytesSent, currentBitrate, abrLevel,
        latencyMs: Math.round(delay),
      }));

      flushQueue();

      if (chunksSent === 3) {
        setStage("buffering");
        log("⊠ Jitter buffer filling (3 chunks)...", "var(--accent)");
        setTimeout(() => {
          if (!videoRef.current) return;
          setStage("playing"); // Set to playing first to avoid being stuck in buffering visually
          videoRef.current.play().then(() => {
            log("▣ Playback started — rendering stream", "var(--primary)");
          }).catch((err) => {
            log(`⚠ Playback interaction required or failed: ${err.message}`, "var(--accent)");
          });
        }, 200);
      }

      if (i % 20 === 0 && i > 0) {
        log(`⇢ ${chunksSent}/${chunks.length} chunks · ${(bytesSent / 1e6).toFixed(1)}MB · ${currentBitrate}Mbps`, "var(--secondary)");
      }
    }

    if (!abortRef.current && ms.readyState === "open") {
      const endWait = setInterval(() => {
        if (!sb.updating) {
          clearInterval(endWait);
          try { ms.endOfStream(); } catch (e) {}
          log("✓ Stream complete — Render Finished", "var(--primary)");
          setStage("completed");
          setStreaming(false);
        }
      }, 100);
    }
  }, [flushQueue, log, simulatePipelineStats]);

  const stopStreaming = useCallback(() => {
    abortRef.current = true;
    setStreaming(false);
    setStage("idle");
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.src = "";
    }
    chunkQueueRef.current = [];
    log("■ Stream stopped", "var(--danger)");
  }, [log]);

  return { 
    file, setFile, streaming, stage, stats, videoRef, 
    startStreaming, stopStreaming, activeLane 
  };
}
