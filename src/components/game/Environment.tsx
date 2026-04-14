"use client";

import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

export default function Environment() {
  const { scene } = useThree();

  // Dark space-like gradient background
  useEffect(() => {
    scene.background = new THREE.Color("#050510");
    scene.fog = new THREE.FogExp2("#050510", 0.04);
    return () => {
      scene.background = null;
      scene.fog = null;
    };
  }, [scene]);

  return (
    <>
      {/* Ambient fill — very dim so emissive shapes pop */}
      <ambientLight intensity={0.15} />

      {/* Key light — slightly blue-tinted from above */}
      <directionalLight
        position={[5, 12, 8]}
        intensity={1.2}
        color="#b0c8ff"
        castShadow={false}
      />

      {/* Rim light from below — gives depth to falling shapes */}
      <directionalLight
        position={[-4, -6, -4]}
        intensity={0.4}
        color="#ff88aa"
      />

      {/* Subtle point light at origin for glow on nearby shapes */}
      <pointLight position={[0, 0, 4]} intensity={0.6} color="#8888ff" distance={20} />
    </>
  );
}
