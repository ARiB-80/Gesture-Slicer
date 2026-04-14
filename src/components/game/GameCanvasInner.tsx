"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { Physics } from "@react-three/rapier";
import { useGameStore } from "@/store/gameStore";
import Scene from "./Scene";
import PostProcessing from "./PostProcessing";
import HUD from "@/components/ui/HUD";
import StartScreen from "@/components/ui/StartScreen";
import TutorialOverlay from "@/components/ui/TutorialOverlay";
import PauseScreen from "@/components/ui/PauseScreen";
import GameOverScreen from "@/components/ui/GameOverScreen";
import CameraTrackingUI from "@/components/ui/CameraTrackingUI";

export default function GameCanvasInner() {
  const phase = useGameStore((s) => s.phase);
  const isPaused = useGameStore((s) => s.isPaused);

  return (
    <div className="relative w-full h-full">
      {/* ── R3F Canvas ───────────────────────────────────────── */}
      <Canvas
        camera={{ position: [0, 0, 12], fov: 55, near: 0.1, far: 200 }}
        gl={{ antialias: true, alpha: false }}
        dpr={[1, 1.5]}
        style={{ position: "absolute", inset: 0 }}
      >
        <Suspense fallback={null}>
          <Physics gravity={[0, -9.8, 0]} paused={isPaused}>
            <Scene />
          </Physics>
          <PostProcessing />
        </Suspense>
      </Canvas>

      {/* ── DOM overlays (layered above canvas) ─────────────── */}

      {/* Camera feed + tracking status — always present once game started */}
      <CameraTrackingUI />

      {/* HUD — score and lives during active play */}
      {(phase === "playing" || phase === "tutorial") && <HUD />}

      {/* Phase-specific screens */}
      {phase === "start"    && <StartScreen />}
      {phase === "tutorial" && <TutorialOverlay />}
      {phase === "playing"  && isPaused && <PauseScreen />}
      {phase === "gameover" && <GameOverScreen />}
    </div>
  );
}
