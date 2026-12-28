"use client";

import { Environment, Lightformer } from "@react-three/drei/core";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef, type ComponentProps } from "react";
import {
  BufferAttribute,
  BufferGeometry,
  DataTexture,
  DynamicDrawUsage,
  LinearFilter,
  MathUtils,
  Sphere,
  Vector3,
  type Group,
  type Mesh,
  type PerspectiveCamera,
} from "three";
import { createRibbon } from "@/themes/luxury-editorial/components/sculpture/ribbon";
import type { Pose, Stage } from "@/themes/luxury-editorial/components/sculpture/pose";

export interface Quality {
  segments: number;
  rim: number;
  /** Resolution of the reflected studio. */
  studio: number;
  /** Largest device pixel ratio to draw at. */
  dpr: number;
}

export const QUALITY = {
  high: { segments: 420, rim: 28, studio: 512, dpr: 1.75 },
  low: { segments: 240, rim: 18, studio: 256, dpr: 1.5 },
} as const satisfies Record<string, Quality>;

/** How quickly each frame closes the gap to the asked-for pose (higher is quicker). */
const FOLLOW = 5.5;
/** Seconds the band keeps breathing after the last input, before the canvas goes to sleep. */
const AWAKE_FOR = 14;
/** Drawing slower than this many milliseconds a frame, on average, lowers the resolution. */
const SLOW = 26;
/** World units the resting sculpture may fill of the window's shorter side. */
const SPAN = 4.6;

/** A softbox's falloff: bright in the middle, gone at the edges, so no reflection has a hard rim. */
function createFalloff(size = 64) {
  const data = new Uint8Array(size * size * 4);
  const soft = (v: number) => MathUtils.smoothstep(1 - Math.abs(v), 0, 0.75);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const light = soft((x + 0.5) / (size / 2) - 1) * soft((y + 0.5) / (size / 2) - 1);
      const i = (y * size + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = light * 255;
      data[i + 3] = 255;
    }
  }
  const texture = new DataTexture(data, size, size);
  texture.minFilter = texture.magFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

type Light = Pick<ComponentProps<typeof Lightformer>, "intensity" | "color"> & {
  position: [number, number, number];
  scale: [number, number, number];
};

/** Softboxes around a dark room. Their reflections are all the light there is on the metal. */
const LIGHTS: Light[] = [
  // Key: a tall softbox, high on the left.
  { intensity: 6.5, color: "#fff6ea", position: [-5, 3, 3], scale: [2.4, 8, 1] },
  // Broad overhead panel.
  { intensity: 2.6, color: "#f4f1ec", position: [0.5, 6, 0], scale: [10, 4.5, 1] },
  // Two thin strips: the fine lines that run along the edges.
  { intensity: 13, color: "#ffffff", position: [4.4, 1.6, 3.4], scale: [0.42, 9, 1] },
  { intensity: 7, color: "#eef1f5", position: [5.2, -0.6, -1.6], scale: [0.9, 10, 1] },
  // Rim from behind, a broad low fill in front, and the floor's faint bounce.
  { intensity: 4, color: "#f3efe8", position: [-2, 1, -6], scale: [8, 1.4, 1] },
  { intensity: 0.5, color: "#cfcac2", position: [1.5, -1, 7], scale: [9, 7, 1] },
  { intensity: 0.6, color: "#d9d3c9", position: [0, -5, 1], scale: [10, 7, 1] },
];

/** The reflected studio, drawn once into a cube map: no image files. */
function Studio({ resolution }: { resolution: number }) {
  const falloff = useMemo(() => createFalloff(), []);
  useEffect(() => () => falloff.dispose(), [falloff]);
  return (
    <Environment resolution={resolution} frames={1}>
      <color attach="background" args={["#070707"]} />
      {LIGHTS.map((light) => (
        <Lightformer
          key={light.position.join()}
          form="rect"
          map={falloff}
          target={[0, 0, 0]}
          {...light}
        />
      ))}
    </Environment>
  );
}

export function SculptureScene({
  stage,
  quality,
  still = false,
  onReady,
}: {
  stage: Stage;
  quality: Quality;
  /** Reduced motion: take each pose at once and never move by itself. */
  still?: boolean;
  onReady?: () => void;
}) {
  const invalidate = useThree((state) => state.invalidate);
  const setDpr = useThree((state) => state.setDpr);
  const pace = useRef({ frames: 0, time: 0 });
  const group = useRef<Group>(null);
  const current = useRef<Pose>({ ...stage.pose });
  const pointer = useRef({ x: 0, y: 0 });
  const mesh = useRef<Mesh>(null);
  const awake = useRef(0);
  const drift = useRef(0);
  const drawn = useRef(false);

  const ribbon = useMemo(
    () => createRibbon(quality.segments, quality.rim),
    [quality.segments, quality.rim],
  );
  const geometry = useMemo(() => {
    const result = new BufferGeometry();
    for (const [name, data] of [
      ["position", ribbon.position],
      ["normal", ribbon.normal],
      ["color", ribbon.shade],
    ] as const) {
      result.setAttribute(name, new BufferAttribute(data, 3).setUsage(DynamicDrawUsage));
    }
    result.setIndex(new BufferAttribute(ribbon.index, 1));
    result.boundingSphere = new Sphere(new Vector3(), 6);
    return result;
  }, [ribbon]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useLayoutEffect(() => {
    const wake = () => {
      awake.current = AWAKE_FOR;
      invalidate();
    };
    wake();
    return stage.onWake(wake);
  }, [stage, invalidate]);

  useFrame(({ camera, size, scene, viewport }, delta) => {
    // Only frames drawn back to back say how fast the device is; a pause before one doesn't.
    if (delta < 0.12) {
      pace.current.frames++;
      pace.current.time += delta * 1000;
      if (pace.current.frames === 45) {
        const slow = pace.current.time / 45 > SLOW;
        pace.current = { frames: 0, time: 0 };
        if (slow && viewport.dpr > 0.8) setDpr(Math.max(0.75, viewport.dpr * 0.75));
      }
    }
    const step = Math.min(delta, 1 / 20);
    const pose = current.current;
    const follow = still ? 1 : 1 - Math.exp(-FOLLOW * step);
    let gap = 0;
    for (const key of Object.keys(pose) as (keyof Pose)[]) {
      const distance = stage.pose[key] - pose[key];
      gap = Math.max(gap, Math.abs(distance));
      pose[key] += distance * follow;
    }
    const look = still ? 0 : 1 - Math.exp(-2.6 * step);
    pointer.current.x += (stage.pointer.x - pointer.current.x) * look;
    pointer.current.y += (stage.pointer.y - pointer.current.y) * look;

    // Breathing: slows to a stop as the canvas gets ready to sleep.
    awake.current = Math.max(0, awake.current - step);
    const breath = still ? 0 : MathUtils.smoothstep(awake.current, 0, 4);
    drift.current += step * 0.07 * breath;

    const { entrance } = stage;
    ribbon.update({ form: pose.form, wring: pose.wring, drift: drift.current, bloom: entrance });
    const { attributes } = mesh.current!.geometry;
    for (const name of ["position", "normal", "color"]) attributes[name].needsUpdate = true;

    const eye = camera as PerspectiveCamera;
    eye.position.setFromSphericalCoords(pose.distance, Math.PI / 2 - pose.lift, pose.orbit);
    eye.lookAt(0, 0, 0);
    // Shift the picture rather than the object: it keeps its perspective wherever it stands.
    eye.setViewOffset(
      size.width,
      size.height,
      -pose.x * size.width,
      pose.y * size.height,
      size.width,
      size.height,
    );

    const seen = 2 * pose.distance * Math.tan(MathUtils.degToRad(eye.fov / 2));
    // On an upright tablet the type is set wide, as on a desk, so the sculpture gives it room.
    const share = size.width < 768 ? 1 : 0.76;
    const shorter = Math.min(1, (size.width / size.height) * share) * seen;
    const object = group.current!;
    object.scale.setScalar(((pose.scale * shorter) / SPAN) * (0.78 + 0.22 * entrance));
    object.rotation.set(
      pose.turnX - pointer.current.y * 0.14,
      pose.turnY -
        (1 - entrance) * 2.4 +
        pointer.current.x * 0.24 +
        Math.sin(drift.current * 4) * 0.05,
      pose.turnZ,
    );
    scene.environmentRotation.set(0, pose.light + (1 - entrance) * 2 + pointer.current.x * 0.35, 0);
    scene.environmentIntensity = pose.glow;

    if (!drawn.current) {
      drawn.current = true;
      onReady?.();
    }
    const looking =
      Math.abs(stage.pointer.x - pointer.current.x) + Math.abs(stage.pointer.y - pointer.current.y);
    if (!still && (gap > 0.0004 || looking > 0.002 || awake.current > 0)) invalidate();
  });

  return (
    <>
      <Studio resolution={quality.studio} />
      <group ref={group}>
        <mesh ref={mesh} geometry={geometry} frustumCulled={false}>
          <meshPhysicalMaterial
            vertexColors
            color="#d8d5cf"
            metalness={1}
            roughness={0.16}
            envMapIntensity={1}
          />
        </mesh>
      </group>
    </>
  );
}
