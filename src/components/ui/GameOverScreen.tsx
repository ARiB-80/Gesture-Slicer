"use client";

import { useGameStore } from "@/store/gameStore";

export default function GameOverScreen() {
  const score = useGameStore((s) => s.score);
  const resetGame = useGameStore((s) => s.resetGame);
  const setPhase = useGameStore((s) => s.setPhase);

  const getMessage = () => {
    if (score >= 300) return "Blade Master! 🏆";
    if (score >= 200) return "Lethal Slicer! ⚔️";
    if (score >= 100) return "Nice work! 💪";
    if (score >= 50)  return "Keep practising! 🙃";
    return "Time's up!";
  };

  return (
    <div
      className="absolute inset-0 z-30 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.8)", backdropFilter: "blur(10px)" }}
    >
      <div
        className="flex flex-col items-center gap-8 px-10 py-10 rounded-3xl max-w-sm w-full mx-4 text-center"
        style={{
          background: "rgba(255,255,255,0.06)",
          border: "1px solid rgba(255,255,255,0.12)",
          boxShadow: "0 0 80px rgba(136,221,255,0.15)",
          animation: "fade-in 0.5s ease both",
        }}
      >
        <div>
          <h2
            className="text-4xl font-bold text-white mb-1"
            style={{ textShadow: "0 0 30px rgba(136,221,255,0.6)" }}
          >
            Time&apos;s Up!
          </h2>
          <p className="text-white/50 text-sm">{getMessage()}</p>
        </div>

        {/* Score display */}
        <div
          className="px-8 py-5 rounded-2xl"
          style={{
            background: "rgba(255,255,255,0.08)",
            border: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <p className="text-white/50 text-xs tracking-widest uppercase mb-1">
            Final Score
          </p>
          <p
            className="text-5xl font-bold text-white tabular-nums"
            style={{ textShadow: "0 0 30px rgba(136,221,255,0.8)" }}
          >
            {score}
          </p>
        </div>

        <div className="w-full flex flex-col gap-3">
          <button
            onClick={resetGame}
            className="
              w-full py-4 rounded-2xl text-base font-semibold text-white
              cursor-pointer transition-all duration-200
            "
            style={{
              background: "linear-gradient(135deg, #55aaff, #8855ff)",
              boxShadow: "0 0 30px rgba(85,170,255,0.4)",
            }}
          >
            Play Again
          </button>

          <button
            onClick={() => setPhase("start")}
            className="
              w-full py-3 rounded-2xl text-sm font-medium text-white/60
              hover:text-white/80 cursor-pointer transition-colors duration-200
              bg-white/5 hover:bg-white/10 border border-white/10
            "
          >
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}
