"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGameStore } from "@/store/gameStore";
import { randomShapeConfig } from "@/lib/shapeDefinitions";
import FallingShape from "./FallingShape";
import type { ActiveShape } from "@/types/game";

// ---------------------------------------------------------------------------
// Difficulty → spawn interval
// ---------------------------------------------------------------------------

const SPAWN_CONFIG = {
  easy:   { interval: 2.2, minX: -4.5, maxX: 4.5 },
  medium: { interval: 1.4, minX: -5.0, maxX: 5.0 },
  hard:   { interval: 0.9, minX: -5.5, maxX: 5.5 },
} as const;

const MAX_SHAPES = 8;

// ---------------------------------------------------------------------------
// ShapeManager
// ---------------------------------------------------------------------------

export default function ShapeManager() {
  const timerRef = useRef(0);

  const shapes = useGameStore((s) => s.shapes);
  const phase = useGameStore((s) => s.phase);
  const isPaused = useGameStore((s) => s.isPaused);
  const difficulty = useGameStore((s) => s.difficulty);

  useFrame((_, delta) => {
    if (phase !== "playing" || isPaused) return;

    // Tick the game countdown timer
    useGameStore.getState().tickTimer(delta);

    // Spawn shapes on interval
    timerRef.current += delta;
    const cfg = SPAWN_CONFIG[difficulty];

    if (timerRef.current >= cfg.interval && shapes.length < MAX_SHAPES) {
      timerRef.current = 0;

      const spawnX = cfg.minX + Math.random() * (cfg.maxX - cfg.minX);

      const newShape: ActiveShape = {
        id: crypto.randomUUID(),
        config: randomShapeConfig(),
        spawnX,
        spawnedAt: performance.now(),
        sliced: false,
      };

      useGameStore.getState().addShape(newShape);
    }
  });

  return (
    <>
      {shapes.map((shape) => (
        <FallingShape key={shape.id} shape={shape} />
      ))}
    </>
  );
}
