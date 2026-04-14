"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useGameStore } from "@/store/gameStore";
import SwordTrail from "./SwordTrail";

const BLADE_COLOR = new THREE.Color("#aaeeff");
const BLADE_EMISSIVE = new THREE.Color("#55bbff");
const CORE_COLOR = new THREE.Color("#ffffff");

export default function Sword() {
  const bladeRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    const { sword } = useGameStore.getState();
    if (!sword.isTracking) {
      bladeRef.current && (bladeRef.current.visible = false);
      coreRef.current && (coreRef.current.visible = false);
      glowRef.current && (glowRef.current.visible = false);
      return;
    }

    const { tip, positions } = sword;

    // Show sword parts
    bladeRef.current && (bladeRef.current.visible = true);
    coreRef.current && (coreRef.current.visible = true);
    glowRef.current && (glowRef.current.visible = true);

    // Position sword tip at finger tip
    if (bladeRef.current) bladeRef.current.position.set(tip.x, tip.y, tip.z);
    if (coreRef.current) coreRef.current.position.set(tip.x, tip.y, tip.z);
    if (glowRef.current) glowRef.current.position.set(tip.x, tip.y, tip.z);

    // Orient the blade along the direction of movement (if enough trail)
    if (positions.length >= 3) {
      const prev = positions[positions.length - 3];
      const curr = tip;
      const dx = curr.x - prev.x;
      const dy = curr.y - prev.y;
      const dz = curr.z - prev.z;
      const len = Math.sqrt(dx * dx + dy * dy + dz * dz);

      if (len > 0.01) {
        const dir = new THREE.Vector3(dx / len, dy / len, dz / len);
        const quaternion = new THREE.Quaternion().setFromUnitVectors(
          new THREE.Vector3(0, 1, 0), // default blade "up" axis
          dir
        );
        bladeRef.current && bladeRef.current.quaternion.copy(quaternion);
        coreRef.current && coreRef.current.quaternion.copy(quaternion);
        glowRef.current && glowRef.current.quaternion.copy(quaternion);
      }
    }
  });

  return (
    <group>
      {/* Outer glow (large, semi-transparent) */}
      <mesh ref={glowRef} visible={false}>
        <capsuleGeometry args={[0.12, 1.0, 4, 8]} />
        <meshBasicMaterial
          color={BLADE_EMISSIVE}
          transparent
          opacity={0.25}
          depthWrite={false}
        />
      </mesh>

      {/* Blade body */}
      <mesh ref={bladeRef} visible={false}>
        <capsuleGeometry args={[0.06, 0.9, 4, 8]} />
        <meshStandardMaterial
          color={BLADE_COLOR}
          emissive={BLADE_EMISSIVE}
          emissiveIntensity={3.0}
          transparent
          opacity={0.85}
        />
      </mesh>

      {/* Bright core */}
      <mesh ref={coreRef} visible={false}>
        <capsuleGeometry args={[0.025, 0.8, 4, 8]} />
        <meshBasicMaterial color={CORE_COLOR} />
      </mesh>

      {/* Motion trail */}
      <SwordTrail />
    </group>
  );
}
