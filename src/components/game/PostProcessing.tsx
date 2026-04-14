"use client";

import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";

export default function PostProcessing() {
  return (
    <EffectComposer>
      <Bloom
        intensity={1.4}
        luminanceThreshold={0.2}
        luminanceSmoothing={0.85}
        blendFunction={BlendFunction.ADD}
        mipmapBlur
      />
    </EffectComposer>
  );
}
