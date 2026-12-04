import { useEffect, useState } from "react";

const TARGET_TS = new Date("2027-01-08T00:00:00+05:30").getTime();

function computeDiff() {
  const diff = Math.max(0, TARGET_TS - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);
  return {
    days: String(days).padStart(3, "0"),
    hours: String(hours).padStart(2, "0"),
    mins: String(mins).padStart(2, "0"),
    secs: String(secs).padStart(2, "0"),
  };
}

export function CountdownStrip() {
  const [time, setTime] = useState(computeDiff);

  useEffect(() => {
    const id = window.setInterval(() => setTime(computeDiff()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const units = [
    { label: "DAYS", value: time.days },
    { label: "HRS", value: time.hours },
    { label: "MIN", value: time.mins },
    { label: "SEC", value: time.secs },
  ];

  return (
    <div
      role="timer"
      aria-label="Countdown to EBHIGNA 2K27 on January 8, 2027"
      className="mt-5 grid w-full max-w-[304px] grid-cols-4 items-center divide-x divide-[#27272A]/90 sm:mt-6 sm:max-w-[380px]"
    >
      {units.map((u) => (
        <div key={u.label} className="flex flex-col items-center justify-center px-1.5 py-0.5 sm:px-3">
          <span className="font-display text-[clamp(20px,3vw,30px)] font-bold leading-none tracking-[-0.02em] tabular-nums text-[#F5F5F5]">
            {u.value}
          </span>
          <span className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-[#A1A1AA] sm:text-[10px] sm:tracking-[0.2em]">
            {u.label}
          </span>
        </div>
      ))}
    </div>
  );
}
