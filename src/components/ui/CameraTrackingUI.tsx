"use client";

import { useGameStore } from "@/store/gameStore";
import { useVideoRef } from "@/contexts/VideoContext";

/**
 * Bottom-right camera panel.
 *
 * The <video> element is ALWAYS mounted so its ref is available for
 * `srcObject` assignment regardless of the current game phase.
 * The outer wrapper is invisible (zero-size, no pointer events) on the
 * start screen, then snaps to its position once the game begins.
 */
export default function CameraTrackingUI() {
  const phase = useGameStore((s) => s.phase);
  const isTracking = useGameStore((s) => s.sword.isTracking);
  const videoRef = useVideoRef();

  const showPanel = phase !== "start";

  return (
    <div
      className="absolute z-10"
      style={{
        bottom: showPanel ? "1rem" : 0,
        right: showPanel ? "1rem" : 0,
        width: showPanel ? "auto" : 0,
        height: showPanel ? "auto" : 0,
        overflow: "hidden",
        transition: "bottom 0.3s ease, right 0.3s ease",
        animation: showPanel ? "fade-in 0.4s ease both" : undefined,
      }}
    >
      {/* Camera feed thumbnail */}
      <div
        className="flex flex-col items-center gap-2"
        style={{ opacity: showPanel ? 1 : 0 }}
      >
        <div
          className="relative w-36 h-28 rounded-2xl overflow-hidden"
          style={{
            border: "1px solid rgba(255,255,255,0.15)",
            boxShadow: isTracking
              ? "0 0 16px rgba(0,255,150,0.3)"
              : "0 0 8px rgba(0,0,0,0.5)",
            transition: "box-shadow 0.3s ease",
          }}
        >
          {/* Single <video> element — mirrored to match user's natural view */}
          {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className="w-full h-full object-cover"
            style={{ transform: "scaleX(-1)" }}
            aria-hidden="true"
          />
          {/* Overlay gradient */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(to bottom, transparent 60%, rgba(0,0,0,0.5))",
            }}
          />
        </div>

        {/* Tracking status badge */}
        <div
          className="flex items-center gap-1.5 px-3 py-1 rounded-full"
          style={{
            background: "rgba(0,0,0,0.65)",
            border: "1px solid rgba(255,255,255,0.1)",
            backdropFilter: "blur(8px)",
          }}
        >
          <span
            className="w-2 h-2 rounded-full flex-shrink-0"
            style={{
              backgroundColor: isTracking ? "#00ff88" : "#666666",
              boxShadow: isTracking ? "0 0 6px #00ff88" : "none",
              animation: isTracking ? "pulse-green 1.2s infinite" : "none",
            }}
          />
          <span
            className="text-xs font-mono whitespace-nowrap"
            style={{ color: isTracking ? "#aaffcc" : "#777777" }}
          >
            {isTracking ? "Hand detected" : "No hand detected"}
          </span>
        </div>
      </div>
    </div>
  );
}
