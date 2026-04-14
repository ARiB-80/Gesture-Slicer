"use client";

import { useFrame } from "@react-three/fiber";
import { useGameStore } from "@/store/gameStore";
import { useShapeRefs } from "@/contexts/ShapeRefsContext";
import { segmentIntersectsSphere } from "@/lib/collisionMath";
import { boundingRadius } from "@/lib/shapeDefinitions";
import type { Vec3 } from "@/types/game";

/**
 * Invisible R3F component — runs line-sphere sweep detection every frame.
 * For each consecutive pair of sword trail positions, checks every active shape.
 */
export default function CollisionDetector() {
  const shapeRefsMap = useShapeRefs();

  useFrame(() => {
    const { sword, shapes, isPaused, phase, markSliced, pushSlice } =
      useGameStore.getState();

    if (phase !== "playing" && phase !== "tutorial") return;
    if (isPaused) return;
    if (!sword.isTracking || sword.positions.length < 2) return;

    const positions = sword.positions;

    for (let i = 1; i < positions.length; i++) {
      const p1 = positions[i - 1];
      const p2 = positions[i];

      for (const shape of shapes) {
        if (shape.sliced) continue;

        const body = shapeRefsMap.current.get(shape.id);
        if (!body) continue;

        const pos = body.translation();
        const centre: Vec3 = { x: pos.x, y: pos.y, z: pos.z };
        const radius = boundingRadius(shape.config);

        if (segmentIntersectsSphere(p1, p2, centre, radius)) {
          markSliced(shape.id);

          const midX = (p1.x + p2.x) / 2;
          const midY = (p1.y + p2.y) / 2;
          const len = Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1;

          pushSlice({
            id: shape.id,
            contactPoint: { x: pos.x, y: pos.y, z: pos.z },
            sliceNormal: {
              x: (p2.x - p1.x) / len,
              y: (p2.y - p1.y) / len,
              z: 0,
            },
            config: shape.config,
          });

          // Give score based on difficulty
          const points = { easy: 10, medium: 15, hard: 20 }[
            useGameStore.getState().difficulty
          ];
          useGameStore.getState().addScore(points);

          // Remove the shape a tick later so Rapier can clean up cleanly
          setTimeout(() => useGameStore.getState().removeShape(shape.id), 80);
        }
      }
    }
  });

  return null;
}
