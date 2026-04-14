import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { subscribeWithSelector } from "zustand/middleware";
import type {
  GamePhase,
  Difficulty,
  ActiveShape,
  SwordState,
  SliceEvent,
  Vec3,
} from "@/types/game";

// ---------------------------------------------------------------------------
// Store interface
// ---------------------------------------------------------------------------

interface GameStore {
  // --- Phase ---
  phase: GamePhase;
  setPhase: (p: GamePhase) => void;

  // --- Scoring & Timer ---
  score: number;
  timeLeft: number;       // seconds remaining, counts down from 60
  addScore: (n: number) => void;
  tickTimer: (delta: number) => void;  // call every frame with delta in seconds
  resetGame: () => void;

  // --- Active shapes ---
  shapes: ActiveShape[];
  addShape: (s: ActiveShape) => void;
  removeShape: (id: string) => void;
  markSliced: (id: string) => void;

  // --- Sword / hand tracking ---
  sword: SwordState;
  updateSword: (tip: Vec3, history: Vec3[], isTracking: boolean) => void;
  clearSword: () => void;

  // --- Slice event queue ---
  pendingSlices: SliceEvent[];
  pushSlice: (e: SliceEvent) => void;
  consumeSlice: (id: string) => void;

  // --- Pause ---
  isPaused: boolean;
  togglePause: () => void;

  // --- Settings ---
  difficulty: Difficulty;
  setDifficulty: (d: Difficulty) => void;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const GAME_DURATION = 60; // seconds
const ZERO_VEC3: Vec3 = { x: 0, y: 0, z: 0 };

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useGameStore = create<GameStore>()(
  subscribeWithSelector(
    immer((set) => ({
      // Phase
      phase: "start" as GamePhase,
      setPhase: (p) =>
        set((s) => {
          s.phase = p;
        }),

      // Scoring & Timer
      score: 0,
      timeLeft: GAME_DURATION,
      addScore: (n) =>
        set((s) => {
          s.score += n;
        }),
      tickTimer: (delta) =>
        set((s) => {
          if (s.phase !== "playing" || s.isPaused) return;
          s.timeLeft = Math.max(0, s.timeLeft - delta);
          if (s.timeLeft <= 0) s.phase = "gameover";
        }),
      resetGame: () =>
        set((s) => {
          s.score = 0;
          s.timeLeft = GAME_DURATION;
          s.shapes = [];
          s.pendingSlices = [];
          s.isPaused = false;
          s.phase = "tutorial";
        }),

      // Shapes
      shapes: [],
      addShape: (shape) =>
        set((s) => {
          s.shapes.push(shape);
        }),
      removeShape: (id) =>
        set((s) => {
          s.shapes = s.shapes.filter((sh) => sh.id !== id);
        }),
      markSliced: (id) =>
        set((s) => {
          const sh = s.shapes.find((sh) => sh.id === id);
          if (sh) sh.sliced = true;
        }),

      // Sword
      sword: { tip: ZERO_VEC3, positions: [], isTracking: false },
      updateSword: (tip, history, isTracking) =>
        set((s) => {
          s.sword.tip = tip;
          s.sword.positions = history;
          s.sword.isTracking = isTracking;
        }),
      clearSword: () =>
        set((s) => {
          s.sword.positions = [];
          s.sword.isTracking = false;
        }),

      // Slice events
      pendingSlices: [],
      pushSlice: (e) =>
        set((s) => {
          s.pendingSlices.push(e);
        }),
      consumeSlice: (id) =>
        set((s) => {
          s.pendingSlices = s.pendingSlices.filter((sl) => sl.id !== id);
        }),

      // Pause
      isPaused: false,
      togglePause: () =>
        set((s) => {
          if (s.phase === "playing") s.isPaused = !s.isPaused;
        }),

      // Settings
      difficulty: "medium" as Difficulty,
      setDifficulty: (d) =>
        set((s) => {
          s.difficulty = d;
        }),
    }))
  )
);
