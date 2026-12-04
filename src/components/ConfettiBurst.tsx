import { useEffect, useRef, useState } from "react";

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vRot: number;
}

export function ConfettiBurst({ burstKey }: { burstKey: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (burstKey <= 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    setVisible(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ["#2563FF", "#3B82F6", "#60A5FA", "#F5F5F5", "#8B5CF6"];
    const particles: ConfettiParticle[] = Array.from({ length: 56 }, (_, i) => ({
      x: width * (0.28 + Math.random() * 0.44),
      y: height * 0.48 + (Math.random() - 0.5) * 90,
      vx: (Math.random() - 0.5) * 7.5,
      vy: -5 - Math.random() * 6,
      size: 5 + Math.random() * 4,
      color: colors[i % colors.length],
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.22,
    }));

    const start = performance.now();
    const duration = 1700;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      ctx.clearRect(0, 0, width, height);

      if (elapsed >= duration) {
        setVisible(false);
        return;
      }

      const fade =
        elapsed > duration * 0.65
          ? 1 - (elapsed - duration * 0.65) / (duration * 0.35)
          : 1;

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.24;
        p.rotation += p.vRot;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = Math.max(0, fade);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [burstKey]);

  if (!visible && burstKey <= 0) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[180] ${visible ? "block" : "hidden"}`}
    />
  );
}
