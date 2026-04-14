"use client";

import { useGameStore } from "@/store/gameStore";

export default function PauseScreen() {
  const togglePause = useGameStore((s) => s.togglePause);
  const resetGame = useGameStore((s) => s.resetGame);
  const setPhase = useGameStore((s) => s.setPhase);
  const score = useGameStore((s) => s.score);

  return (
    <div
      className="absolute inset-0 z-20 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.65)", backdropFilter: "blur(8px)" }}
    >
      <div
        className="flex flex-col items-center gap-6 px-10 py-10 rounded-3xl max-w-xs w-full mx-4 text-center"
        style={{
          background: "rgba(255,255,255,0.07)",
          border: "1px solid rgba(255,255,255,0.15)",
          boxShadow: "0 0 60px rgba(100,180,255,0.15)",
          animation: "fade-in 0.25s ease both",
        }}
      >
        <span className="text-5xl">⏸</span>

        <div>
          <h2 className="text-3xl font-bold text-white mb-1">Paused</h2>
          <p className="text-white/50 text-sm">Score: {score}</p>
        </div>

        <div className="w-full flex flex-col gap-3">
          {/* Resume */}
          <button
            onClick={togglePause}
            className="
              w-full py-3.5 rounded-2xl text-base font-semibold text-white
              cursor-pointer transition-all duration-200
            "
            style={{
              background: "linear-gradient(135deg, #55aaff, #8855ff)",
              boxShadow: "0 0 24px rgba(85,170,255,0.35)",
            }}
          >
            ▶ Resume
          </button>

          {/* Restart */}
          <button
            onClick={resetGame}
            className="
              w-full py-3 rounded-2xl text-sm font-medium text-white/80
              bg-white/10 hover:bg-white/15 border border-white/15
              cursor-pointer transition-all duration-200
            "
          >
            ↺ Restart
          </button>

          {/* Quit */}
          <button
            onClick={() => setPhase("start")}
            className="
              w-full py-3 rounded-2xl text-sm font-medium text-white/50
              hover:text-white/70 cursor-pointer transition-colors duration-200
            "
          >
            ✕ Quit to menu
          </button>
        </div>

        <p className="text-white/30 text-xs">Press Space to resume</p>
      </div>
    </div>
  );
}
