import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import type { EventItem } from "../data/ebhignaData";

interface EventBentoCardProps {
  event: EventItem;
  className?: string;
}

export function EventBentoCard({ event, className = "" }: EventBentoCardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cardRef = useRef<HTMLElement | null>(null);
  const [onScreen, setOnScreen] = useState(false);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        setOnScreen(entries[0]?.isIntersecting ?? false);
      },
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(180, rect.width);
      height = Math.max(180, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = (sec: number) => {
      ctx.clearRect(0, 0, width, height);

      if (event.slug === "clue-fusion") {
        const cx = width * 0.68;
        const cy = height * 0.4;
        ctx.strokeStyle = "rgba(59, 130, 246, 0.52)";
        ctx.lineWidth = 1.1;
        for (let r = 18; r < Math.min(width, height) * 0.56; r += 11) {
          ctx.beginPath();
          ctx.arc(cx, cy, r, -0.35 + (r % 3) * 0.2, Math.PI * 1.45);
          ctx.stroke();
        }
        const scanY = (sec * 48) % height;
        ctx.strokeStyle = "rgba(59, 130, 246, 0.92)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, scanY);
        ctx.lineTo(width, scanY);
        ctx.stroke();
      } else if (event.slug === "bug2gold") {
        const line = "const bug=null; if(x>0){ fix(x); } return gold;";
        ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillStyle = "rgba(139, 92, 246, 0.72)";
        const offset = (sec * 22) % 24;
        for (let y = -24 + offset; y < height + 24; y += 24) {
          ctx.fillText(line, 16, y);
        }
      } else if (event.slug === "prompt-to-profit") {
        const prompt = "> generate profit report...";
        const chars = Math.floor((sec * 7) % (prompt.length + 10));
        ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillStyle = "rgba(245, 158, 11, 0.85)";
        ctx.fillText(prompt.slice(0, Math.min(prompt.length, chars)), 20, 48);

        const barCount = 7;
        const baseX = width * 0.52;
        const baseY = height * 0.52;
        for (let i = 0; i < barCount; i++) {
          const h = 18 + Math.abs(Math.sin(sec * 1.6 + i * 0.7)) * 46;
          ctx.fillStyle = "rgba(245, 158, 11, 0.48)";
          ctx.fillRect(baseX + i * 16, baseY - h, 9, h);
        }
      } else {
        const cx = width * 0.72;
        const cy = height * 0.42;
        const nodes: { x: number; y: number }[] = [];
        for (let i = 0; i < 6; i++) {
          const ang = sec * 0.6 + (i * Math.PI * 2) / 6;
          const rx = 44 + (i % 2) * 26;
          const ry = 32 + (i % 2) * 18;
          nodes.push({ x: cx + Math.cos(ang) * rx, y: cy + Math.sin(ang) * ry });
        }
        ctx.strokeStyle = "rgba(20, 184, 166, 0.48)";
        ctx.lineWidth = 1.1;
        nodes.forEach((n) => {
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(n.x, n.y);
          ctx.stroke();
        });
        ctx.fillStyle = "rgba(20, 184, 166, 0.9)";
        ctx.beginPath();
        ctx.arc(cx, cy, 5, 0, Math.PI * 2);
        ctx.fill();
        nodes.forEach((n) => {
          ctx.beginPath();
          ctx.arc(n.x, n.y, 3, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    };

    if (!onScreen || mq.matches) {
      draw(1.5);
      return () => window.removeEventListener("resize", resize);
    }

    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      draw((now - start) / 1000);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [event.slug, onScreen]);

  const ruleBadge = event.rounds?.length
    ? `${event.rounds.length} ROUNDS · ${event.guidelines.length} RULES`
    : `${event.guidelines.length} RULES`;

  return (
    <article
      ref={cardRef}
      style={{ ["--card-accent" as string]: event.accentPrimary }}
      className={`reveal-target group relative flex min-h-[250px] flex-col justify-between overflow-hidden border border-[#27272A] bg-[#111111] p-6 transition-all duration-200 hover:-translate-y-[3px] hover:border-[var(--card-accent)] ${className}`}
    >
      {/* Top 2px event accent strip */}
      <div
        className="pointer-events-none absolute top-0 left-0 right-0 h-[2px]"
        style={{ backgroundColor: event.accentPrimary }}
        aria-hidden="true"
      />

      {/* Procedural Animation Canvas */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111111] via-[#111111]/75 to-transparent"
        aria-hidden="true"
      />

      {/* Top Metadata Header */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
        <span
          className="font-mono text-[11px] font-semibold tracking-[0.08em]"
          style={{ color: event.accentPrimary }}
        >
          {event.number} / {event.dateLabel?.toUpperCase() || "STRIDES 2K27"}
        </span>
        <span className="border border-[#27272A] bg-[#080808]/85 px-2.5 py-1 font-mono text-[10px] tracking-[0.08em] text-[#A1A1AA]">
          {ruleBadge}
        </span>
      </div>

      {/* Title, Tagline, Description & Direct Detail/Register Actions */}
      <div className="relative z-10 mt-10">
        <p className="font-mono text-[11px] tracking-[0.08em] text-[#A1A1AA]">
          {event.tagline}
        </p>
        <h3 className="mt-1 font-display text-2xl font-bold tracking-[-0.02em] text-[#F5F5F5]">
          {event.title}
        </h3>
        <p className="mt-2 text-sm text-[#A1A1AA]">{event.shortDescription}</p>

        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <Link
            to={`/events/${event.slug}`}
            className="inline-flex items-center gap-1.5 border border-[#27272A] bg-[#080808]/90 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#F5F5F5] transition-colors hover:border-[#F5F5F5] hover:bg-white/10"
          >
            View Details →
          </Link>
          <Link
            to={`/events/${event.slug}#register`}
            style={{ backgroundColor: event.accentPrimary }}
            className="inline-flex items-center gap-1.5 px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#080808] transition-opacity hover:opacity-90"
          >
            Register
          </Link>
        </div>
      </div>
    </article>
  );
}
