"use client";

import { useMemo } from "react";
import { Line } from "@react-three/drei";
import * as THREE from "three";
import { useGameStore } from "@/store/gameStore";

const TRAIL_COLOR = new THREE.Color("#88ddff");

export default function SwordTrail() {
  const positions = useGameStore((s) => s.sword.positions);
  const isTracking = useGameStore((s) => s.sword.isTracking);

  // Need at least 2 points for a line
  if (!isTracking || positions.length < 2) return null;

  const points = positions.map(
    (p) => new THREE.Vector3(p.x, p.y, p.z)
  );

  // Vertex colors: oldest = transparent, newest = full brightness
  const colors = positions.map((_, i) => {
    const t = i / (positions.length - 1); // 0 (oldest) → 1 (newest)
    return new THREE.Color().lerpColors(
      new THREE.Color(0, 0, 0),
      TRAIL_COLOR,
      t
    );
  });

  return (
    <Line
      points={points}
      vertexColors={colors}
      lineWidth={5}
      transparent
      opacity={0.9}
    />
  );
}
