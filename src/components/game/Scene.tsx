"use client";

import { useEffect } from "react";
import { useGameStore } from "@/store/gameStore";
import Environment from "./Environment";
import HandTracker from "./HandTracker";
import Sword from "./Sword";
import ShapeManager from "./ShapeManager";
import SliceEffect from "./SliceEffect";
import CollisionDetector from "./CollisionDetector";

/**
 * Orchestrates all R3F content based on the current game phase.
 * Lives inside <Canvas> → <Physics>.
 */
export default function Scene() {
  const phase = useGameStore((s) => s.phase);

  // Space-bar pause handler (keyboard shortcut)
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.code === "Space" && e.target === document.body) {
        e.preventDefault();
        useGameStore.getState().togglePause();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isActive = phase === "playing" || phase === "tutorial";

  return (
    <>
      {/* Lights + background — always rendered */}
      <Environment />

      {/* Hand tracking — active whenever camera is on */}
      {isActive && <HandTracker />}

      {/* Collision detection — runs alongside hand tracking */}
      {isActive && <CollisionDetector />}

      {/* Falling shapes — only during active play */}
      {isActive && <ShapeManager />}

      {/* Slice effects — always available so they can finish even after game over */}
      <SliceEffect />

      {/* Sword trail — visible when tracking */}
      {isActive && <Sword />}
    </>
  );
}
