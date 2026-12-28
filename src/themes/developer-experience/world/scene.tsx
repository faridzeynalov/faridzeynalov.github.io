"use client";

import { Environment, Lightformer } from "@react-three/drei/core";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import {
  BoxGeometry,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  MathUtils,
  MeshStandardMaterial,
  Plane,
  Raycaster,
  Sphere,
  Vector2,
  Vector3,
  type Group,
  type LineBasicMaterial,
  type Mesh,
  type PerspectiveCamera,
} from "three";
import { createForms, createPaint, type Form } from "@/themes/developer-experience/world/forms";
import {
  advance,
  REST,
  world,
  type FormId,
  type Morph,
  type Pose,
} from "@/themes/developer-experience/world/world";

export interface Quality {
  pieces: number;
  dpr: number;
  studio: number;
}

export const QUALITY = {
  high: { pieces: 1350, dpr: 1.75, studio: 256 },
  low: { pieces: 680, dpr: 1.5, studio: 128 },
} as const satisfies Record<string, Quality>;

const BACKGROUND = "#0b0d0e";
/** World units that fill the window's shorter side at scale 1. */
const SPAN = 7.4;
const DISTANCE = 15;
/** How quickly the pose closes on the one asked for. */
const FOLLOW = 6;
/** Average frame time (ms) above which the resolution is lowered. */
const SLOW = 26;

const VERTEX_HEAD = /* glsl */ `
attribute vec3 aPosA, aPosB, aSizeA, aSizeB;
attribute vec4 aTurnA, aTurnB;
attribute vec3 aPaint; // shade, lit, seed
uniform float uMix, uSpread, uBorn, uSweep, uPush, uGlow;
uniform vec3 uPointer;
varying vec3 vCorner, vSize;
varying float vShade, vLit, vSweep;

vec3 turned(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }

void piece(out vec3 at, out vec3 size, out vec4 turn) {
  float seed = aPaint.z;
  // Each piece leaves and lands in its own time.
  float m = clamp(uMix * 1.55 - seed * 0.55, 0.0, 1.0);
  m = m * m * (3.0 - 2.0 * m);
  at = mix(aPosA, aPosB, m);
  size = mix(aSizeA, aSizeB, m);
  turn = normalize(mix(aTurnA, dot(aTurnA, aTurnB) < 0.0 ? -aTurnB : aTurnB, m));
  // Between forms it swings out around the axis, not straight across.
  float air = sin(m * 3.14159265);
  float swing = air * (seed - 0.5) * 1.5;
  float c = cos(swing), s = sin(swing);
  at.xz = mat2(c, -s, s, c) * at.xz;
  at += normalize(at + 0.001) * air * (0.2 + seed * 0.9);
  size *= 1.0 - air * 0.25;
  // Pulled apart, and assembled.
  float born = smoothstep(seed * 0.7, seed * 0.7 + 0.3, uBorn);
  at += normalize(at + 0.001) * (uSpread * (0.25 + seed * 1.6) + (1.0 - born) * (1.5 + seed * 3.0));
  size *= born;
  // Pieces make way for the pointer.
  vec3 away = at - uPointer;
  float near = exp(-dot(away, away) * 1.1) * uPush;
  at += normalize(away + 0.001) * near * 0.75;
}
`;

const FRAGMENT_HEAD = /* glsl */ `
uniform vec3 uAccent, uGround;
uniform float uLight;
varying vec3 vCorner, vSize;
varying float vShade, vLit, vSweep;
`;

function createMaterial() {
  const uniforms: Uniforms = {
    uMix: { value: 0 },
    uSpread: { value: 0 },
    uBorn: { value: 0 },
    uSweep: { value: 99 },
    uPush: { value: 0 },
    uGlow: { value: 0 },
    uPointer: { value: new Vector3(99, 0, 0) },
    uAccent: { value: new Color(world.accent) },
    uGround: { value: new Color(BACKGROUND) },
    uLight: { value: 1 },
  };
  const material = new MeshStandardMaterial({ metalness: 0.55, roughness: 0.38 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${VERTEX_HEAD}`)
      .replace(
        "#include <beginnormal_vertex>",
        /* glsl */ `
        vec3 at, size; vec4 turn;
        piece(at, size, turn);
        vec3 objectNormal = turned(turn, normal);
        vCorner = position; vSize = size;
        vShade = aPaint.x; vLit = max(aPaint.y, uGlow * (0.4 + 0.5 * aPaint.z));
        vSweep = exp(-pow((at.x * 0.55 + at.y - uSweep) * 1.7, 2.0));`,
      )
      .replace("#include <begin_vertex>", "vec3 transformed = turned(turn, position * size) + at;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${FRAGMENT_HEAD}`)
      .replace(
        "#include <color_fragment>",
        /* glsl */ `
        vec3 paint = mix(vec3(0.035, 0.042, 0.046), vec3(0.74, 0.8, 0.77), vShade * vShade);
        diffuseColor.rgb = mix(paint, uAccent, vLit);`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        /* glsl */ `
        // A hairline along every edge, one pixel wide at any size.
        vec3 toEdge = (0.5 - abs(vCorner)) * vSize;
        float low = min(toEdge.x, toEdge.y), high = max(toEdge.x, toEdge.y);
        float edge = max(low, min(high, toEdge.z));
        float line = 1.0 - smoothstep(0.0, fwidth(edge) * 1.4, edge);
        totalEmissiveRadiance += mix(vec3(0.17, 0.2, 0.2) * (0.35 + vShade), uAccent, vLit) * line * 0.8;
        totalEmissiveRadiance += uAccent * (vLit * 0.42 + vSweep * 0.55);`,
      )
      .replace(
        "#include <opaque_fragment>",
        /* glsl */ `#include <opaque_fragment>
        // Depth: what is further off sinks into the ground colour.
        float depth = smoothstep(${(DISTANCE - 2.5).toFixed(1)}, ${(DISTANCE + 6).toFixed(1)}, vViewPosition.z);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, uGround, max(depth * 0.88, 1.0 - uLight));`,
      );
  };
  // The frame loop reaches them through the mesh.
  material.userData.uniforms = uniforms;
  return material;
}

interface Uniforms {
  uMix: { value: number };
  uSpread: { value: number };
  uBorn: { value: number };
  uSweep: { value: number };
  uPush: { value: number };
  uGlow: { value: number };
  uPointer: { value: Vector3 };
  uAccent: { value: Color };
  uGround: { value: Color };
  uLight: { value: number };
}

/** A measuring frame: the corners of a box, and ticks along two of its edges. */
function createFrame() {
  const points: number[] = [];
  const [w, h, d] = [3.3, 3.5, 2.1];
  const arm = 0.34;
  for (const x of [-1, 1])
    for (const y of [-1, 1])
      for (const z of [-1, 1]) {
        const corner = [x * w, y * h, z * d];
        for (let axis = 0; axis < 3; axis++) {
          const end = [...corner];
          end[axis] -= [x, y, z][axis] * arm;
          points.push(...corner, ...end);
        }
      }
  for (let i = -16; i <= 16; i++) {
    const long = i % 4 === 0 ? 0.2 : 0.09;
    points.push((i / 16) * w, -h, d, (i / 16) * w, -h - long, d);
    points.push(-w, (i / 16) * h, d, -w - long, (i / 16) * h, d);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(points, 3));
  return geometry;
}

export function Scene({
  quality,
  still,
  onReady,
}: {
  quality: Quality;
  /** Reduced motion: every pose and form is taken at once. */
  still: boolean;
  onReady: () => void;
}) {
  const invalidate = useThree((state) => state.invalidate);
  const setDpr = useThree((state) => state.setDpr);
  const group = useRef<Group>(null);
  const mesh = useRef<Mesh<InstancedBufferGeometry, MeshStandardMaterial>>(null);
  const frameLines = useRef<LineBasicMaterial>(null);
  const count = quality.pieces;

  const material = useMemo(() => createMaterial(), []);
  const frameGeometry = useMemo(() => createFrame(), []);
  const { geometry, dress } = useMemo(() => {
    const box = new BoxGeometry(1, 1, 1);
    const result = new InstancedBufferGeometry();
    result.index = box.index;
    result.setAttribute("position", box.getAttribute("position"));
    result.setAttribute("normal", box.getAttribute("normal"));
    result.instanceCount = count;
    result.boundingSphere = new Sphere(new Vector3(), 20);
    const paint = createPaint(count);
    const mixed = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) mixed.set([paint.shade[i], paint.lit[i], paint.seed[i]], i * 3);
    result.setAttribute("aPaint", new InstancedBufferAttribute(mixed, 3));

    const formOf = createForms(count);
    const buffers = new WeakMap<Form, InstancedBufferAttribute[]>();
    const attributesOf = (id: FormId) => {
      const form = formOf(id);
      let set = buffers.get(form);
      if (!set) {
        set = [
          new InstancedBufferAttribute(form.position, 3),
          new InstancedBufferAttribute(form.size, 3),
          new InstancedBufferAttribute(form.turn, 4),
        ];
        buffers.set(form, set);
      }
      return set;
    };
    const wearing = { A: "", B: "" };
    return {
      geometry: result,
      /** Points the shader at the two forms it is between; each is uploaded once. */
      dress(slot: "A" | "B", id: FormId) {
        if (wearing[slot] === id) return;
        wearing[slot] = id;
        const [position, size, turn] = attributesOf(id);
        result.setAttribute(`aPos${slot}`, position);
        result.setAttribute(`aSize${slot}`, size);
        result.setAttribute(`aTurn${slot}`, turn);
      },
    };
  }, [count]);
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
      frameGeometry.dispose();
    },
    [geometry, material, frameGeometry],
  );

  const state = useRef({
    morph: { from: world.want.from, to: world.want.from, mix: 0 } as Morph,
    pose: { ...world.want.pose },
    pointer: new Vector2(),
    push: 0,
    pulses: world.pulses,
    sweep: 99,
    ready: false,
    pace: { frames: 0, time: 0 },
  });
  const tools = useMemo(
    () => ({ ray: new Raycaster(), plane: new Plane(), hit: new Vector3(), accent: new Color() }),
    [],
  );

  useLayoutEffect(() => {
    const stop = world.onWake(invalidate);
    invalidate();
    return stop;
  }, [invalidate]);

  useFrame(({ camera, size, viewport }, delta) => {
    const s = state.current;
    if (delta < 0.12) {
      s.pace.frames++;
      s.pace.time += delta * 1000;
      if (s.pace.frames === 40) {
        const slow = s.pace.time / 40 > SLOW;
        s.pace = { frames: 0, time: 0 };
        if (slow && viewport.dpr > 0.8) setDpr(Math.max(0.75, viewport.dpr * 0.75));
      }
    }
    const step = Math.min(delta, 1 / 20);
    const close = still ? 1 : 1 - Math.exp(-FOLLOW * step);

    // Form: the page's, unless one was picked by hand.
    const want: Morph = world.pick ? { from: world.pick, to: world.pick, mix: 0 } : world.want;
    let busy = false;
    if (still) s.morph = { ...want };
    else busy = advance(s.morph, want, step);
    dress("A", s.morph.from);
    dress("B", s.morph.to);

    // Pose.
    const goal: Pose = world.hold
      ? { ...REST, ...world.want.pose, ...world.hold }
      : world.want.pose;
    if (world.unwind) {
      world.unwind = false;
      s.pose.ry = goal.ry + ((s.pose.ry - goal.ry + Math.PI * 9) % (Math.PI * 2)) - Math.PI;
    }
    for (const key of Object.keys(s.pose) as (keyof Pose)[]) {
      const gap = goal[key] - s.pose[key];
      s.pose[key] += gap * close;
      if (Math.abs(gap) > 0.0005) busy = true;
    }
    const { pose } = s;

    // Pointer.
    const look = still ? 0 : 1 - Math.exp(-4 * step);
    s.pointer.x += (world.pointer.x - s.pointer.x) * look;
    s.pointer.y += (world.pointer.y - s.pointer.y) * look;
    s.push += (world.pointer.active - s.push) * look;
    if (
      !still &&
      Math.abs(world.pointer.x - s.pointer.x) +
        Math.abs(world.pointer.y - s.pointer.y) +
        Math.abs(world.pointer.active - s.push) >
        0.004
    )
      busy = true;

    // A sweep of light, corner to corner.
    if (world.pulses !== s.pulses) {
      s.pulses = world.pulses;
      s.sweep = still ? 99 : 6.5;
    }
    if (s.sweep > -7 && s.sweep < 90) {
      s.sweep -= step * 7.5;
      busy = true;
    }

    const eye = camera as PerspectiveCamera;
    eye.position.set(0, 0, DISTANCE);
    // The picture is shifted, not the object: it keeps its perspective wherever it stands.
    eye.setViewOffset(
      size.width,
      size.height,
      -pose.x * size.width,
      pose.y * size.height,
      size.width,
      size.height,
    );
    const seen = 2 * DISTANCE * Math.tan(MathUtils.degToRad(eye.fov / 2));
    const shorter = Math.min(1, (size.width / size.height) * 1.02) * seen;
    const object = group.current!;
    object.scale.setScalar((pose.scale * shorter) / SPAN);
    object.rotation.set(pose.rx - s.pointer.y * 0.1, pose.ry + s.pointer.x * 0.16, pose.rz);
    object.updateMatrixWorld();

    const u = mesh.current!.material.userData.uniforms as Uniforms;
    u.uMix.value = s.morph.mix;
    u.uSpread.value = pose.spread;
    u.uBorn.value = world.born;
    u.uSweep.value = s.sweep;
    u.uLight.value = pose.light;
    u.uPush.value = s.push;
    u.uGlow.value = pose.glow;
    u.uAccent.value.lerp(tools.accent.set(world.accent), still ? 1 : 1 - Math.exp(-5 * step));
    if (
      Math.abs(u.uAccent.value.r - tools.accent.r) + Math.abs(u.uAccent.value.g - tools.accent.g) >
      0.004
    )
      busy = true;
    if (s.push > 0.01) {
      tools.ray.setFromCamera(s.pointer, eye);
      tools.plane.setFromNormalAndCoplanarPoint(
        tools.hit.set(0, 0, 1),
        u.uPointer.value.set(0, 0, 0.4 * object.scale.z),
      );
      if (tools.ray.ray.intersectPlane(tools.plane, tools.hit))
        u.uPointer.value.copy(object.worldToLocal(tools.hit));
    }
    frameLines.current!.opacity = pose.frame * pose.light * 0.5 * world.born;

    world.report({ ...s.morph, pose });
    if (!s.ready) {
      s.ready = true;
      onReady();
    }
    if (busy && !still) invalidate();
  });

  return (
    <>
      <Environment resolution={quality.studio} frames={1}>
        <color attach="background" args={["#050606"]} />
        <Lightformer intensity={5} color="#f3fff4" position={[-4, 5, 5]} scale={[5, 3, 1]} />
        <Lightformer intensity={2.4} color="#dfe9ff" position={[6, 1, 2]} scale={[1.2, 9, 1]} />
        <Lightformer intensity={1.6} color="#ffffff" position={[0, -6, 2]} scale={[9, 2, 1]} />
        <Lightformer intensity={3} color="#e9ffc0" position={[2, 3, -6]} scale={[9, 1.2, 1]} />
      </Environment>
      <directionalLight position={[-5, 7, 9]} intensity={1.7} color="#f4fff4" />
      <directionalLight position={[8, -2, 5]} intensity={0.45} color="#c9d8ff" />
      <group ref={group}>
        <mesh ref={mesh} geometry={geometry} material={material} frustumCulled={false} />
        <lineSegments geometry={frameGeometry} frustumCulled={false}>
          <lineBasicMaterial ref={frameLines} color="#aebbb4" transparent depthWrite={false} />
        </lineSegments>
      </group>
    </>
  );
}
