"use client";

import { Canvas } from "@react-three/fiber";
import { ACESFilmicToneMapping } from "three";
import type { Stage } from "@/themes/luxury-editorial/components/sculpture/pose";
import { QUALITY, SculptureScene } from "@/themes/luxury-editorial/components/sculpture/scene";

/** The WebGL part, in its own chunk: three.js loads only once the page itself is up. */
export default function SculptureCanvas({
  stage,
  still,
  onReady,
  onLost,
}: {
  stage: Stage;
  still: boolean;
  onReady: () => void;
  onLost: () => void;
}) {
  const modest =
    window.matchMedia("(pointer: coarse), (max-width: 767.98px)").matches ||
    navigator.hardwareConcurrency <= 4;
  const quality = modest ? QUALITY.low : QUALITY.high;

  return (
    <Canvas
      frameloop="demand"
      dpr={[1, quality.dpr]}
      camera={{ fov: 28, near: 0.5, far: 40 }}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
        toneMapping: ACESFilmicToneMapping,
        toneMappingExposure: 1.15,
      }}
      resize={{ scroll: false, debounce: { scroll: 0, resize: 120 } }}
      onCreated={({ gl }) => gl.domElement.addEventListener("webglcontextlost", onLost)}
    >
      <SculptureScene stage={stage} quality={quality} still={still} onReady={onReady} />
    </Canvas>
  );
}
