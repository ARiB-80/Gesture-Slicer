import type { ShapeConfig } from "@/types/game";

// ---------------------------------------------------------------------------
// Shape configuration registry — scales bumped ~40% for better visibility
// ---------------------------------------------------------------------------

export const SHAPE_CONFIGS: ShapeConfig[] = [
  { kind: "sphere",       color: "#ff3333", emissive: "#cc0000", scale: 1.10, mass: 1.0 },
  { kind: "cube",         color: "#33ff66", emissive: "#00cc44", scale: 1.15, mass: 1.2 },
  { kind: "dodecahedron", color: "#4488ff", emissive: "#2255dd", scale: 1.25, mass: 1.5 },
  { kind: "torus",        color: "#ff8800", emissive: "#cc5500", scale: 1.20, mass: 1.0 },
  { kind: "cone",         color: "#ff33ff", emissive: "#cc00cc", scale: 1.15, mass: 1.0 },
  { kind: "icosahedron",  color: "#ffff00", emissive: "#cccc00", scale: 1.05, mass: 1.1 },
  { kind: "octahedron",   color: "#00ffdd", emissive: "#00ccaa", scale: 1.10, mass: 1.0 },
];

export function randomShapeConfig(): ShapeConfig {
  return SHAPE_CONFIGS[Math.floor(Math.random() * SHAPE_CONFIGS.length)];
}

/** Approximate bounding-sphere radius for collision detection. */
export function boundingRadius(config: ShapeConfig): number {
  if (config.kind === "torus") return config.scale * 0.85;
  return config.scale * 0.65;
}
