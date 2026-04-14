"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RigidBody, CuboidCollider } from "@react-three/rapier";
import type { RapierRigidBody } from "@react-three/rapier";
import type { ActiveShape } from "@/types/game";
import { useShapeRefs } from "@/contexts/ShapeRefsContext";
import { useGameStore } from "@/store/gameStore";

interface Props {
  shape: ActiveShape;
}

// ---------------------------------------------------------------------------
// Geometry selector
// ---------------------------------------------------------------------------

function ShapeGeometry({
  kind,
  scale,
}: {
  kind: ActiveShape["config"]["kind"];
  scale: number;
}) {
  switch (kind) {
    case "sphere":
      return <sphereGeometry args={[0.5 * scale, 28, 28]} />;
    case "cube":
      return <boxGeometry args={[scale, scale, scale]} />;
    case "dodecahedron":
      return <dodecahedronGeometry args={[0.55 * scale, 0]} />;
    case "torus":
      return <torusGeometry args={[0.38 * scale, 0.14 * scale, 16, 80]} />;
    case "cone":
      return <coneGeometry args={[0.45 * scale, 0.9 * scale, 28]} />;
    case "icosahedron":
      return <icosahedronGeometry args={[0.55 * scale, 0]} />;
    case "octahedron":
      return <octahedronGeometry args={[0.55 * scale, 0]} />;
    default:
      return <sphereGeometry args={[0.5 * scale, 28, 28]} />;
  }
}

// ---------------------------------------------------------------------------
// FallingShape
// ---------------------------------------------------------------------------

export default function FallingShape({ shape }: Props) {
  const rigidBodyRef = useRef<RapierRigidBody>(null);
  const shapeRefsMap = useShapeRefs();
  const removedRef = useRef(false);
  const launchedRef = useRef(false);

  // Cleanup shape ref on unmount
  useEffect(() => {
    const id = shape.id;
    return () => {
      shapeRefsMap.current.delete(id);
    };
  }, [shape.id, shapeRefsMap]);

  useFrame(() => {
    const body = rigidBodyRef.current;
    if (!body) return;

    // Register ref for collision detection (runs every frame until registered)
    if (!shapeRefsMap.current.has(shape.id)) {
      shapeRefsMap.current.set(shape.id, body);
    }

    // Apply launch impulse on the first frame the body is ready
    if (!launchedRef.current) {
      launchedRef.current = true;
      const spreadX = (Math.random() - 0.5) * 1.2;
      const impulseY = 24 + Math.random() * 4; // range [24, 28] — arcs into visible viewport
      body.applyImpulse({ x: spreadX, y: impulseY, z: 0 }, true);
      body.applyTorqueImpulse(
        {
          x: (Math.random() - 0.5) * 4,
          y: (Math.random() - 0.5) * 4,
          z: (Math.random() - 0.5) * 4,
        },
        true,
      );
    }

    // Remove from store once the shape falls off the bottom
    if (!shape.sliced && !removedRef.current) {
      if (body.translation().y < -14) {
        removedRef.current = true;
        useGameStore.getState().removeShape(shape.id);
      }
    }
  });

  const { config } = shape;

  return (
    <RigidBody
      ref={rigidBodyRef}
      position={[shape.spawnX, -13, 0]}
      type="dynamic"
      gravityScale={1.4}
      linearDamping={0.05}
      angularDamping={0.1}
      colliders={false}
    >
      <CuboidCollider
        args={[config.scale * 0.45, config.scale * 0.45, config.scale * 0.45]}
      />
      <mesh visible={!shape.sliced}>
        <ShapeGeometry kind={config.kind} scale={config.scale} />
        <meshStandardMaterial
          color={config.color}
          emissive={config.emissive}
          emissiveIntensity={0.5}
          roughness={0.3}
          metalness={0.6}
        />
      </mesh>
    </RigidBody>
  );
}
