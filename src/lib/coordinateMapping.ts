import * as THREE from "three";

// ---------------------------------------------------------------------------
// Reusable scratch objects — avoids per-frame allocations
// ---------------------------------------------------------------------------

const _ndc = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _cam = new THREE.Vector3();

/**
 * Convert a MediaPipe hand-landmark (normalised 0-1) into Three.js world space.
 *
 * MediaPipe coordinate conventions (in a mirrored camera view):
 *   x: 0 = left edge → 1 = right edge
 *   y: 0 = top edge  → 1 = bottom edge
 *   z: depth relative to wrist (ignored here — projected onto a plane)
 *
 * Three.js world conventions (default perspective camera at z=10, looking at origin):
 *   x: negative = left, positive = right
 *   y: positive = top,  negative = bottom
 */
export function toWorldSpace(
  nx: number,
  ny: number,
  camera: THREE.Camera,
  targetZ = 0
): { x: number; y: number; z: number } {
  // Flip X so that moving your right hand → sword moves right on screen.
  // MediaPipe reports positions as if you're *looking at* the camera
  // (i.e. the feed is already mirrored), so 1-nx matches the display.
  const flippedX = 1 - nx;

  // Convert normalised → NDC (-1 … +1)
  const ndcX = flippedX * 2 - 1;
  const ndcY = -(ny * 2 - 1); // Y flipped: canvas top = Three.js +Y

  // Unproject NDC through camera onto a world-space ray
  _ndc.set(ndcX, ndcY, 0.5);
  _ndc.unproject(camera);

  _cam.setFromMatrixPosition(camera.matrixWorld);
  _dir.copy(_ndc).sub(_cam).normalize();

  // Intersect the ray with the plane z = targetZ
  const t = (targetZ - _cam.z) / _dir.z;
  const worldX = _cam.x + _dir.x * t;
  const worldY = _cam.y + _dir.y * t;

  return { x: worldX, y: worldY, z: targetZ };
}
