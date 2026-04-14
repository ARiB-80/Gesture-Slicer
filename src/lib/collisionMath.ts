import type { Vec3 } from "@/types/game";

// ---------------------------------------------------------------------------
// Pure line-sphere intersection — no React / Three.js dependencies.
// ---------------------------------------------------------------------------

/**
 * Returns true if the line segment P1→P2 intersects a sphere
 * centred at `centre` with radius `radius`.
 *
 * Uses the standard quadratic formulation:
 *   Parameterise segment as P(t) = P1 + t*(P2-P1), t ∈ [0,1].
 *   Substitute into |P(t) - C|² = R² and solve.
 */
export function segmentIntersectsSphere(
  p1: Vec3,
  p2: Vec3,
  centre: Vec3,
  radius: number
): boolean {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const dz = p2.z - p1.z;

  const fx = p1.x - centre.x;
  const fy = p1.y - centre.y;
  const fz = p1.z - centre.z;

  const a = dx * dx + dy * dy + dz * dz;
  if (a < 1e-10) return false; // degenerate segment (zero length)

  const b = 2 * (fx * dx + fy * dy + fz * dz);
  const c = fx * fx + fy * fy + fz * fz - radius * radius;

  const discriminant = b * b - 4 * a * c;
  if (discriminant < 0) return false; // no intersection

  const sqrtDisc = Math.sqrt(discriminant);
  const t1 = (-b - sqrtDisc) / (2 * a);
  const t2 = (-b + sqrtDisc) / (2 * a);

  // At least one root must be within [0, 1] for segment to intersect sphere,
  // or the segment can be fully inside the sphere (t1 < 0 && t2 > 1).
  return (
    (t1 >= 0 && t1 <= 1) ||
    (t2 >= 0 && t2 <= 1) ||
    (t1 < 0 && t2 > 1)
  );
}
