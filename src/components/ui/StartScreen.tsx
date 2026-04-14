"use client";

import { useState } from "react";
import { useGameStore } from "@/store/gameStore";
import { useVideoRef } from "@/contexts/VideoContext";
import type { Difficulty } from "@/types/game";

export default function StartScreen() {
  const setPhase = useGameStore((s) => s.setPhase);
  const setDifficulty = useGameStore((s) => s.setDifficulty);
  const difficulty = useGameStore((s) => s.difficulty);
  const videoRef = useVideoRef();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleStart() {
    setLoading(true);
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: 640, height: 480 },
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setPhase("tutorial");
    } catch {
      setError(
        "Camera access denied. Please allow camera access and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const difficulties: Difficulty[] = ["easy", "medium", "hard"];

  return (
    <div
      className="absolute inset-0 z-30 flex items-center justify-center"
      style={{
        background:
          "radial-gradient(ellipse at center, #0a0a2e 0%, #000008 100%)",
      }}
    >
      {/* Floating background shapes (decorative) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {["🔷", "🔶", "💠", "🔹", "🟣"].map((emoji, i) => (
          <div
            key={i}
            className="absolute text-4xl opacity-10 animate-bounce"
            style={{
              left: `${10 + i * 20}%`,
              top: `${15 + (i % 3) * 25}%`,
              animationDelay: `${i * 0.4}s`,
              animationDuration: `${2 + i * 0.5}s`,
            }}
          >
            {emoji}
          </div>
        ))}
      </div>

      {/* Card */}
      <div
        className="relative z-10 flex flex-col items-center gap-10 px-12 py-12 rounded-3xl max-w-sm w-full mx-4"
        style={{
          background: "rgba(255,255,255,0.05)",
          backdropFilter: "blur(20px)",
          border: "1px solid rgba(255,255,255,0.12)",
          boxShadow: "0 0 60px rgba(100,180,255,0.15)",
        }}
      >
        {/* Title */}
        <div className="text-center flex flex-col gap-3">
          <p className="text-white/60 text-sm tracking-widest uppercase">
            HCI Gesture Game
          </p>
          <div>
            <h1
              className="text-6xl font-bold text-white leading-tight"
              style={{ textShadow: "0 0 40px rgba(100,200,255,0.8)" }}
            >
              Gesture
            </h1>
            <h1
              className="text-6xl font-bold leading-tight"
              style={{
                background: "linear-gradient(90deg, #88ddff, #aa88ff)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Slicer
            </h1>
          </div>
        </div>

        {/* Difficulty selector */}
        <div className="w-full flex flex-col gap-4">
          <p className="text-white/50 text-xs tracking-widest uppercase text-center">
            Difficulty
          </p>
          <div className="flex gap-3">
            {difficulties.map((d) => (
              <button
                key={d}
                onClick={() => setDifficulty(d)}
                className={`
                  flex-1 py-3 rounded-xl text-sm font-medium capitalize
                  border transition-all duration-200 cursor-pointer
                  ${
                    difficulty === d
                      ? "bg-white/20 border-white/40 text-white"
                      : "bg-white/5 border-white/10 text-white/50 hover:bg-white/10"
                  }
                `}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        {/* Error */}
        {error && (
          <p className="text-red-400 text-sm text-center bg-red-400/10 rounded-xl px-5 py-4 border border-red-400/20">
            {error}
          </p>
        )}

        {/* Start button */}
        <button
          onClick={handleStart}
          disabled={loading}
          className="
            w-full py-5 rounded-2xl text-lg font-semibold text-white
            transition-all duration-200 cursor-pointer
            disabled:opacity-50 disabled:cursor-not-allowed
          "
          style={{
            background: loading
              ? "rgba(136,221,255,0.2)"
              : "linear-gradient(135deg, #55aaff, #8855ff)",
            boxShadow: loading ? "none" : "0 0 30px rgba(85,170,255,0.4)",
          }}
        >
          {loading ? "Starting camera…" : "Start Game"}
        </button>

        <p className="text-white/30 text-xs text-center">
          Allow camera access when prompted
        </p>
      </div>
    </div>
  );
}
