"use client";

import { useRef, useEffect, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useGameStore } from "@/store/gameStore";
import type { SliceEvent, ShapeConfig } from "@/types/game";

// ---------------------------------------------------------------------------
// A single sliced half — manual physics, no Rapier
// ---------------------------------------------------------------------------

interface HalfProps {
  startPos: THREE.Vector3;
  velocity: THREE.Vector3;
  config: ShapeConfig;
  side: "top" | "bottom";
  onDone: () => void;
}

function SlicedHalf({ startPos, velocity, config, side, onDone }: HalfProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const elapsedRef = useRef(0);
  const pos = useRef(startPos.clone());
  const vel = useRef(velocity.clone());
  const DURATION = 1.4;
  const GRAVITY = -6;
  const doneRef = useRef(false);

  useFrame((_, delta) => {
    if (doneRef.current || !meshRef.current) return;
    elapsedRef.current += delta;
    const t = elapsedRef.current;

    if (t > DURATION) {
      doneRef.current = true;
      onDone();
      return;
    }

    // Simple Euler integration with gravity
    vel.current.y += GRAVITY * delta;
    pos.current.addScaledVector(vel.current, delta);

    meshRef.current.position.copy(pos.current);
    meshRef.current.rotation.x += 2.5 * delta * (side === "top" ? 1 : -1);
    meshRef.current.rotation.z += 1.8 * delta;

    // Fade out over the last 40 % of lifetime
    const fadeStart = DURATION * 0.6;
    const opacity =
      t > fadeStart ? 1 - (t - fadeStart) / (DURATION - fadeStart) : 1;
    const mat = meshRef.current.material as THREE.MeshStandardMaterial;
    mat.opacity = Math.max(0, opacity);
  });

  const { scale } = config;
  const halfScale = scale * 0.5;

  return (
    <mesh ref={meshRef} position={startPos}>
      <sphereGeometry args={[halfScale * 0.6, 12, 12]} />
      <meshStandardMaterial
        color={config.color}
        emissive={config.emissive}
        emissiveIntensity={0.8}
        transparent
        opacity={1}
      />
    </mesh>
  );
}

// ---------------------------------------------------------------------------
// Particle burst
// ---------------------------------------------------------------------------

interface ParticlesProps {
  origin: THREE.Vector3;
  color: string;
  onDone: () => void;
}

function ParticleBurst({ origin, color, onDone }: ParticlesProps) {
  const COUNT = 16;
  const posRef = useRef<Float32Array>(new Float32Array(COUNT * 3));
  const velRef = useRef<THREE.Vector3[]>(
    Array.from({ length: COUNT }, () =>
      new THREE.Vector3(
        (Math.random() - 0.5) * 8,
        Math.random() * 6 + 2,
        (Math.random() - 0.5) * 4
      )
    )
  );
  const pointsRef = useRef<THREE.Points>(null);
  const elapsed = useRef(0);
  const done = useRef(false);
  const DURATION = 1.0;

  // Initialise positions at origin
  useEffect(() => {
    for (let i = 0; i < COUNT; i++) {
      posRef.current[i * 3] = origin.x;
      posRef.current[i * 3 + 1] = origin.y;
      posRef.current[i * 3 + 2] = origin.z;
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useFrame((_, delta) => {
    if (done.current || !pointsRef.current) return;
    elapsed.current += delta;
    if (elapsed.current > DURATION) {
      done.current = true;
      onDone();
      return;
    }

    const GRAVITY = -5;
    for (let i = 0; i < COUNT; i++) {
      velRef.current[i].y += GRAVITY * delta;
      posRef.current[i * 3] += velRef.current[i].x * delta;
      posRef.current[i * 3 + 1] += velRef.current[i].y * delta;
      posRef.current[i * 3 + 2] += velRef.current[i].z * delta;
    }

    const attr = (
      pointsRef.current.geometry.attributes.position as THREE.BufferAttribute
    );
    attr.array = posRef.current;
    attr.needsUpdate = true;

    const mat = pointsRef.current.material as THREE.PointsMaterial;
    mat.opacity = 1 - elapsed.current / DURATION;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[posRef.current, 3]}
          count={COUNT}
        />
      </bufferGeometry>
      <pointsMaterial
        color={color}
        size={0.18}
        transparent
        opacity={1}
        sizeAttenuation
      />
    </points>
  );
}

// ---------------------------------------------------------------------------
// One full slice event (two halves + particles)
// ---------------------------------------------------------------------------

interface SliceInstanceProps {
  event: SliceEvent;
  onComplete: (id: string) => void;
}

function SliceInstance({ event, onComplete }: SliceInstanceProps) {
  const [doneCount, setDoneCount] = useState(0);
  const PARTS = 3; // 2 halves + 1 particle burst

  const origin = new THREE.Vector3(
    event.contactPoint.x,
    event.contactPoint.y,
    event.contactPoint.z
  );

  // Perpendicular to slice normal for flying apart
  const perpX = -event.sliceNormal.y;
  const perpY = event.sliceNormal.x;
  const SPEED = 3.5;

  const velTop = new THREE.Vector3(
    perpX * SPEED + (Math.random() - 0.5),
    perpY * SPEED + 2,
    (Math.random() - 0.5) * 2
  );
  const velBottom = new THREE.Vector3(
    -perpX * SPEED + (Math.random() - 0.5),
    -perpY * SPEED + 1,
    (Math.random() - 0.5) * 2
  );

  function markDone() {
    setDoneCount((c) => {
      const next = c + 1;
      if (next >= PARTS) onComplete(event.id);
      return next;
    });
  }

  return (
    <>
      <SlicedHalf
        startPos={origin.clone()}
        velocity={velTop}
        config={event.config}
        side="top"
        onDone={markDone}
      />
      <SlicedHalf
        startPos={origin.clone()}
        velocity={velBottom}
        config={event.config}
        side="bottom"
        onDone={markDone}
      />
      <ParticleBurst
        origin={origin}
        color={event.config.emissive}
        onDone={markDone}
      />
    </>
  );
}

// ---------------------------------------------------------------------------
// SliceEffect — renders all pending slice events
// ---------------------------------------------------------------------------

export default function SliceEffect() {
  const pendingSlices = useGameStore((s) => s.pendingSlices);
  const consumeSlice = useGameStore((s) => s.consumeSlice);

  return (
    <>
      {pendingSlices.map((evt) => (
        <SliceInstance
          key={evt.id}
          event={evt}
          onComplete={(id) => consumeSlice(id)}
        />
      ))}
    </>
  );
}
