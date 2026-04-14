"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import type { HandLandmarker } from "@mediapipe/tasks-vision";
import { createHandLandmarker, destroyHandLandmarker } from "@/lib/mediapipe";
import { toWorldSpace } from "@/lib/coordinateMapping";
import { useGameStore } from "@/store/gameStore";
import { useVideoRef } from "@/contexts/VideoContext";
import type { Vec3 } from "@/types/game";

const TRAIL_LENGTH = 22;

/**
 * Invisible R3F component that runs the MediaPipe detection loop.
 * Must be inside <Canvas> to access useThree() and useFrame().
 */
export default function HandTracker() {
  const { camera } = useThree();
  const videoRef = useVideoRef();
  const landmarkerRef = useRef<HandLandmarker | null>(null);
  const trailRef = useRef<Vec3[]>([]);
  const activeRef = useRef(false);

  const updateSword = useGameStore((s) => s.updateSword);

  // Initialise MediaPipe (once)
  useEffect(() => {
    activeRef.current = true;
    createHandLandmarker()
      .then((hl) => {
        if (activeRef.current) landmarkerRef.current = hl;
      })
      .catch(console.error);

    return () => {
      activeRef.current = false;
      destroyHandLandmarker();
      landmarkerRef.current = null;
    };
  }, []);

  // Run detection every R3F frame (synced with render loop ~60fps)
  useFrame(() => {
    const { phase, isPaused } = useGameStore.getState();

    // Only run during active game phases
    if (phase === "start" || phase === "gameover") return;
    if (isPaused) return;

    const video = videoRef.current;
    if (!landmarkerRef.current || !video || video.readyState < 2) return;

    let results;
    try {
      results = landmarkerRef.current.detectForVideo(video, performance.now());
    } catch {
      return; // video not ready yet
    }

    if (results.landmarks && results.landmarks.length > 0) {
      const lm = results.landmarks[0];
      // Landmark 8 = index finger tip
      const tip = lm[8];
      const world = toWorldSpace(tip.x, tip.y, camera);

      // Build circular trail buffer
      const prev = trailRef.current;
      const next = prev.length >= TRAIL_LENGTH ? prev.slice(1) : prev;
      trailRef.current = [...next, world];

      updateSword(world, trailRef.current, true);
    } else {
      trailRef.current = [];
      updateSword({ x: 0, y: -100, z: 0 }, [], false);
    }
  });

  return null; // renders nothing
}
