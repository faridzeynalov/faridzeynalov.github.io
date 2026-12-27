"use client";

import { Canvas } from "@react-three/fiber";
import { ACESFilmicToneMapping } from "three";
import { QUALITY, Scene } from "@/themes/developer-experience/world/scene";

/** The WebGL part, in a chunk of its own. Draws only when something has changed. */
export default function WorldCanvas({
  still,
  onReady,
  onLost,
}: {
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
      camera={{ fov: 30, near: 0.4, far: 60 }}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
        toneMapping: ACESFilmicToneMapping,
        toneMappingExposure: 1.1,
      }}
      resize={{ scroll: false, debounce: { scroll: 0, resize: 120 } }}
      onCreated={({ gl }) => gl.domElement.addEventListener("webglcontextlost", onLost)}
    >
      <Scene quality={quality} still={still} onReady={onReady} />
    </Canvas>
  );
}
