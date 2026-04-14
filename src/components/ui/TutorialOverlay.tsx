"use client";

import { useEffect, useRef, useState } from "react";
import { useGameStore } from "@/store/gameStore";

const AUTO_DISMISS_MS = 6000;

export default function TutorialOverlay() {
  const setPhase = useGameStore((s) => s.setPhase);
  const isTracking = useGameStore((s) => s.sword.isTracking);
  const [trackingMs, setTrackingMs] = useState(0);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const autoDismissRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const trackingCountRef = useRef(0);

  // Count consecutive frames where hand is detected
  useEffect(() => {
    const TICK_MS = 100;
    const REQUIRED_MS = 2000;

    timerRef.current = setInterval(() => {
      if (isTracking) {
        trackingCountRef.current += TICK_MS;
        setTrackingMs((t) => Math.min(t + TICK_MS, REQUIRED_MS));
        setProgress(trackingCountRef.current / REQUIRED_MS);

        if (trackingCountRef.current >= REQUIRED_MS) {
          dismiss();
        }
      } else {
        // Reset if hand disappears
        trackingCountRef.current = 0;
        setTrackingMs(0);
        setProgress(0);
      }
    }, TICK_MS);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTracking]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-dismiss after timeout
  useEffect(() => {
    autoDismissRef.current = setTimeout(dismiss, AUTO_DISMISS_MS);
    return () => {
      if (autoDismissRef.current) clearTimeout(autoDismissRef.current);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function dismiss() {
    if (timerRef.current) clearInterval(timerRef.current);
    if (autoDismissRef.current) clearTimeout(autoDismissRef.current);
    setPhase("playing");
  }

  const clampedProgress = Math.min(progress, 1);

  return (
    <div
      className="absolute inset-0 z-20 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.55)", backdropFilter: "blur(4px)" }}
    >
      <div
        className="flex flex-col items-center gap-6 px-10 py-10 rounded-3xl max-w-md w-full mx-4 text-center"
        style={{
          background: "rgba(255,255,255,0.08)",
          border: "1px solid rgba(255,255,255,0.15)",
          boxShadow: "0 0 60px rgba(100,180,255,0.2)",
          animation: "fade-in 0.5s ease both",
        }}
      >
        {/* Animated hand icon */}
        <div
          className="text-7xl"
          style={{ animation: "sweep 1.4s ease-in-out infinite" }}
        >
          🤚
        </div>

        {/* Main instruction */}
        <div>
          <h2
            className="text-2xl font-bold text-white mb-2"
            style={{ textShadow: "0 0 20px rgba(136,221,255,0.6)" }}
          >
            Move your hand to slice the shapes
          </h2>
          <p className="text-white/60 text-sm">
            ✦ Swipe your index finger across a falling shape to cut it
          </p>
        </div>

        {/* Tracking progress bar */}
        <div className="w-full">
          <div className="flex justify-between items-center mb-2">
            <span className="text-white/50 text-xs">
              {isTracking ? "Hand detected — hold still…" : "Show your hand to the camera"}
            </span>
            <span className="text-white/50 text-xs">
              {Math.round(clampedProgress * 100)}%
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-white/10">
            <div
              className="h-full rounded-full transition-all duration-100"
              style={{
                width: `${clampedProgress * 100}%`,
                background: isTracking
                  ? "linear-gradient(90deg, #55aaff, #88ddff)"
                  : "rgba(255,255,255,0.2)",
                boxShadow: isTracking ? "0 0 8px rgba(136,221,255,0.6)" : "none",
              }}
            />
          </div>
        </div>

        {/* Skip button */}
        <button
          onClick={dismiss}
          className="
            text-white/40 hover:text-white/70 text-sm
            transition-colors duration-200 cursor-pointer underline
          "
        >
          Skip tutorial
        </button>
      </div>
    </div>
  );
}
