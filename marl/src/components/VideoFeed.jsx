import React, { useEffect, useRef } from "react";

function randBetween(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }

export function VideoFeed({ lane }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const carsRef = useRef([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;

    // Initialize cars if empty
    if (carsRef.current.length === 0) {
      for (let i = 0; i < 12; i++) {
        carsRef.current.push({
          x: Math.random() * W,
          y: Math.random() * H,
          w: randBetween(16, 24),
          h: randBetween(10, 14),
          speed: Math.random() * 1.5 + 0.5,
          hue: randBetween(180, 260),
        });
      }
    }

    // Sync vehicle count (simplified for visual representation)
    const desiredCars = Math.min(lane.vehicleCount, 25);
    while (carsRef.current.length < desiredCars) {
      carsRef.current.push({ 
        x: -20, 
        y: Math.random() * (H - 20) + 10, 
        w: randBetween(16, 24), 
        h: randBetween(10, 14), 
        speed: Math.random() * 1.5 + 0.5, 
        hue: randBetween(180, 260) 
      });
    }
    while (carsRef.current.length > desiredCars) carsRef.current.pop();

    function draw() {
      // Background with subtle scanlines
      ctx.fillStyle = "#050505";
      ctx.fillRect(0, 0, W, H);
      
      // Road markings
      ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
      ctx.lineWidth = 1;
      ctx.setLineDash([10, 15]);
      for (let y = H / 3; y < H; y += H / 3) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }
      ctx.setLineDash([]);

      // Simulating packet loss/noise
      const noise = lane.packetLoss > 10 ? 0.2 : lane.packetLoss > 5 ? 0.1 : 0;
      if (noise > 0 && Math.random() < noise) {
        const blockW = randBetween(30, 100), blockH = randBetween(10, 30);
        const bx = randBetween(0, W - blockW), by = randBetween(0, H - blockH);
        ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.2})`;
        ctx.fillRect(bx, by, blockW, blockH);
      }

      // Draw cars
      carsRef.current.forEach(car => {
        car.x += lane.isGreen ? car.speed * 2 : car.speed * 0.2;
        if (car.x > W + car.w) car.x = -car.w;
        
        // Car body
        ctx.fillStyle = `hsl(${car.hue}, 60%, 40%)`;
        ctx.beginPath();
        ctx.roundRect(car.x, car.y, car.w, car.h, 3);
        ctx.fill();
        
        // Headlights
        ctx.fillStyle = lane.isGreen ? "#fff" : "rgba(255,255,255,0.3)";
        ctx.fillRect(car.x + car.w - 4, car.y + 2, 3, 3);
        ctx.fillRect(car.x + car.w - 4, car.y + car.h - 5, 3, 3);
        
        // Glow if green
        if (lane.isGreen) {
          ctx.shadowBlur = 10;
          ctx.shadowColor = `hsl(${car.hue}, 80%, 60%)`;
        } else {
          ctx.shadowBlur = 0;
        }
      });
      ctx.shadowBlur = 0;

      // Overlay metrics
      ctx.font = "bold 10px JetBrains Mono, monospace";
      ctx.fillStyle = "rgba(0, 255, 100, 0.6)";
      ctx.fillText(`${lane.bitrate.toFixed(1)} Mbps`, 8, 18);
      ctx.fillText(`PSNR: ${lane.psnr.toFixed(1)} dB`, 8, 30);
      
      // Status indicator
      ctx.fillStyle = lane.isGreen ? "rgba(39, 174, 96, 0.8)" : "rgba(231, 76, 60, 0.8)";
      ctx.beginPath();
      ctx.arc(W - 15, 15, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = "8px Inter";
      ctx.fillText(lane.isGreen ? "LIVE" : "STANDBY", W - 55, 18);

      animRef.current = requestAnimationFrame(draw);
    }
    animRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animRef.current);
  }, [lane.isGreen, lane.packetLoss, lane.vehicleCount, lane.bitrate, lane.psnr]);

  return (
    <div style={{ position: "relative", borderRadius: 12, overflow: "hidden", border: `1px solid ${lane.isGreen ? "var(--primary)" : "var(--border)"}`, transition: "border-color 0.4s" }}>
      <canvas ref={canvasRef} width={320} height={180} style={{ display: "block", width: "100%", height: "auto", imageRendering: "pixelated" }} />
      <div style={{
        position: "absolute", bottom: 8, left: 8, background: "rgba(0,0,0,0.6)",
        backdropFilter: "blur(4px)", borderRadius: 6, padding: "2px 8px", fontSize: 10, color: "#fff",
        fontFamily: "var(--font-heading)", border: "1px solid rgba(255,255,255,0.1)"
      }}>
        CAM_{lane.id.toString().padStart(2, '0')} // {lane.direction}
      </div>
    </div>
  );
}
