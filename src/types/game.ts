// ---------------------------------------------------------------------------
// Core game types
// ---------------------------------------------------------------------------

export type GamePhase = "start" | "tutorial" | "playing" | "paused" | "gameover";

export type Difficulty = "easy" | "medium" | "hard";

// ---------------------------------------------------------------------------
// Shape definitions
// ---------------------------------------------------------------------------

export type ShapeKind =
  | "sphere"
  | "cube"
  | "dodecahedron"
  | "torus"
  | "cone"
  | "icosahedron"
  | "octahedron";

export interface ShapeConfig {
  kind: ShapeKind;
  color: string;      // hex, e.g. "#ff4444"
  emissive: string;   // hex for bloom contribution
  scale: number;      // uniform world-space scale
  mass: number;       // Rapier mass
}

export interface ActiveShape {
  id: string;
  config: ShapeConfig;
  spawnX: number;     // initial world-space X spawn position
  spawnedAt: number;  // performance.now()
  sliced: boolean;
}

// ---------------------------------------------------------------------------
// Sword / hand tracking
// ---------------------------------------------------------------------------

/** Plain 3-component vector — safe to store in Zustand (immer won't freeze THREE.Vector3). */
export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface SwordState {
  tip: Vec3;
  positions: Vec3[];   // last N positions (trail history)
  isTracking: boolean;
}

// ---------------------------------------------------------------------------
// Slice events
// ---------------------------------------------------------------------------

export interface SliceEvent {
  id: string;           // matches ActiveShape.id
  contactPoint: Vec3;
  sliceNormal: Vec3;    // direction of the sword sweep at time of hit
  config: ShapeConfig;  // needed by SliceEffect to render the correct geometry
}
