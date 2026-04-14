"use client";

import { useGameStore } from "@/store/gameStore";

function formatTime(seconds: number): string {
  const s = Math.ceil(seconds);
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, "0")}`;
}

export default function HUD() {
  const score = useGameStore((s) => s.score);
  const timeLeft = useGameStore((s) => s.timeLeft);
  const isPaused = useGameStore((s) => s.isPaused);
  const togglePause = useGameStore((s) => s.togglePause);

  const isUrgent = timeLeft <= 10 && timeLeft > 0;

  return (
    <div className="absolute inset-0 pointer-events-none z-10 select-none">
      {/* Score — top left */}
      <div
        className="absolute top-8 left-8 flex flex-col gap-2 px-5 py-4 rounded-2xl"
        style={{
          background: "rgba(0,0,0,0.45)",
          border: "1px solid rgba(255,255,255,0.1)",
          backdropFilter: "blur(10px)",
        }}
      >
        <span className="text-white/50 text-xs font-medium tracking-widest uppercase">
          Score
        </span>
        <span
          className="text-white text-5xl font-bold tabular-nums"
          style={{ textShadow: "0 0 20px rgba(136,221,255,0.8)" }}
        >
          {score}
        </span>
      </div>

      {/* Timer — top centre */}
      <div
        className="absolute top-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 px-6 py-4 rounded-2xl"
        style={{
          background: "rgba(0,0,0,0.45)",
          border: "1px solid rgba(255,255,255,0.1)",
          backdropFilter: "blur(10px)",
        }}
      >
        <span className="text-white/50 text-xs font-medium tracking-widest uppercase">
          Time
        </span>
        <span
          className="text-5xl font-bold tabular-nums transition-colors duration-300"
          style={{
            color: isUrgent ? "#ff4444" : "white",
            textShadow: isUrgent
              ? "0 0 24px rgba(255,68,68,0.9)"
              : "0 0 20px rgba(255,255,255,0.4)",
            animation: isUrgent ? "score-pop 0.5s ease infinite" : undefined,
          }}
        >
          {formatTime(timeLeft)}
        </span>
      </div>

      {/* Pause button — top right */}
      <div className="absolute top-8 right-8 pointer-events-auto">
        <button
          onClick={togglePause}
          className="
            w-11 h-11 rounded-full flex items-center justify-center
            bg-black/45 hover:bg-white/20 border border-white/20
            text-white text-base transition-all duration-150 cursor-pointer
          "
          style={{ backdropFilter: "blur(10px)" }}
          aria-label={isPaused ? "Resume" : "Pause"}
        >
          {isPaused ? "▶" : "⏸"}
        </button>
      </div>
    </div>
  );
}
