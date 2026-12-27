/**
 * The sculpture's geometry: one closed metal band that can take several forms.
 *
 * Every form is a smooth closed curve (a few sine terms per axis) with a frame that says which way
 * the band faces at each point. Because all forms share the same parameter along the band, any
 * mix of them is again a smooth closed band, so the sculpture can turn from one into another
 * without cuts. Everything here is plain arithmetic on typed arrays; three.js only sees the result.
 */

/** [frequency, amplitude, phase in turns] */
type Term = readonly [k: number, amplitude: number, phase: number];

interface FormSpec {
  x: readonly Term[];
  y: readonly Term[];
  z: readonly Term[];
  /** Half the band's width, and how much it swells along its length. */
  width: number;
  swell: Term;
  /** Full turns the band makes along its length, on top of what its curve gives it. */
  turns: number;
  /** Direction the band faces at its start, in turns. */
  facing: number;
}

const TAU = Math.PI * 2;

/**
 * The forms, in the order the page meets them. The numbers were searched for, not typed in: the band
 * never bends sideways more tightly than its own width allows, neither in a form nor anywhere on
 * the way to the next one, so the metal stays free of creases (ribbon.test.ts checks this).
 */
export const FORMS = {
  /** Hero: a loose loop folded back through itself, almost a letterform. */
  fold: {
    x: [
      [1, 0.85, 0.3],
      [2, 0.94, 0.25],
    ],
    y: [
      [1, 1.25, 0.68],
      [2, 0.64, 0.52],
    ],
    z: [
      [1, 0.9, 0.03],
      [2, 0.22, 0.44],
      [3, 0.02, 0.38],
    ],
    width: 0.5,
    swell: [2, 0.18, 0.84],
    turns: -1,
    facing: 0.04,
  },
  /** Work: drawn out into a long wave that crosses the window. */
  wave: {
    x: [[1, 3.2, 0.625]],
    y: [
      [1, 0.78, 0.045],
      [2, 0.64, 0.6],
      [3, 0.17, 0.855],
    ],
    z: [
      [1, 0.92, 0.295],
      [2, 0.28, 0.26],
    ],
    width: 0.5,
    swell: [1, 0.2, 0.795],
    turns: -1,
    facing: 0.75,
  },
  /** About: an upright, wrung column. */
  column: {
    x: [
      [1, 0.25, 0.395],
      [2, 0.77, 0.14],
      [3, 0.07, 0.935],
    ],
    y: [[1, 1.8, 0.625]],
    z: [
      [1, 0.45, 0.355],
      [2, 0.65, 0.43],
      [3, 0.1, 0.055],
    ],
    width: 0.42,
    swell: [2, 0.12, 0.81],
    turns: -1,
    facing: 0.7,
  },
  /** Contact: resolved into a single twisted ring. */
  ring: {
    x: [[1, 1.62, 0.333]],
    y: [[1, 1.62, 0.583]],
    z: [
      [2, 0.22, 0.567],
      [3, 0.1, 0],
    ],
    width: 0.42,
    swell: [1, 0.16, 0.033],
    turns: -2,
    facing: 0,
  },
} as const satisfies Record<string, FormSpec>;

export type FormName = keyof typeof FORMS;
export const FORM_NAMES = Object.keys(FORMS) as FormName[];

interface Form {
  centre: Float32Array;
  facing: Float32Array;
  width: Float32Array;
}

const series = (terms: readonly Term[], t: number) =>
  terms.reduce((sum, [k, a, p]) => sum + a * Math.cos(TAU * (k * t + p)), 0);

const dot = (a: Float32Array, i: number, b: Float32Array, j: number) =>
  a[i] * b[j] + a[i + 1] * b[j + 1] + a[i + 2] * b[j + 2];

function normalise(a: Float32Array, i: number) {
  const length = Math.hypot(a[i], a[i + 1], a[i + 2]) || 1;
  a[i] /= length;
  a[i + 1] /= length;
  a[i + 2] /= length;
}

/** Removes from a[i] its part along the unit vector b[i], leaving it perpendicular. */
function reject(a: Float32Array, b: Float32Array, i: number) {
  const d = dot(a, i, b, i);
  a[i] -= d * b[i];
  a[i + 1] -= d * b[i + 1];
  a[i + 2] -= d * b[i + 2];
}

function cross(out: Float32Array, a: Float32Array, b: Float32Array, i: number) {
  const x = a[i + 1] * b[i + 2] - a[i + 2] * b[i + 1];
  const y = a[i + 2] * b[i] - a[i] * b[i + 2];
  const z = a[i] * b[i + 1] - a[i + 1] * b[i];
  out[i] = x;
  out[i + 1] = y;
  out[i + 2] = z;
}

function tangents(centre: Float32Array, out: Float32Array, n: number) {
  for (let s = 0; s < n; s++) {
    const next = ((s + 1) % n) * 3;
    const previous = ((s + n - 1) % n) * 3;
    const i = s * 3;
    out[i] = centre[next] - centre[previous];
    out[i + 1] = centre[next + 1] - centre[previous + 1];
    out[i + 2] = centre[next + 2] - centre[previous + 2];
    normalise(out, i);
  }
}

/** Curve, width and an untwisted frame (carried along the curve, its closing gap spread evenly). */
function traceForm(spec: Omit<FormSpec, "turns" | "facing">, n: number) {
  const centre = new Float32Array(n * 3);
  const width = new Float32Array(n);
  for (let s = 0; s < n; s++) {
    const t = s / n;
    centre[s * 3] = series(spec.x, t);
    centre[s * 3 + 1] = series(spec.y, t);
    centre[s * 3 + 2] = series(spec.z, t);
    width[s] = spec.width * (1 + series([spec.swell], t));
  }
  const tangent = new Float32Array(n * 3);
  tangents(centre, tangent, n);

  const normal = new Float32Array((n + 1) * 3);
  normal.set([0.3, 0.2, 1]);
  reject(normal, tangent, 0);
  normalise(normal, 0);
  const carried = new Float32Array(3);
  for (let s = 1; s <= n; s++) {
    const to = (s % n) * 3;
    carried.set(normal.subarray((s - 1) * 3, s * 3));
    const d = dot(carried, 0, tangent, to);
    for (let axis = 0; axis < 3; axis++)
      normal[s * 3 + axis] = carried[axis] - d * tangent[to + axis];
    normalise(normal, s * 3);
  }
  const side = new Float32Array(n * 3);
  for (let s = 0; s < n; s++) cross(side, tangent, normal, s * 3);
  const gap = Math.atan2(dot(normal, n * 3, side, 0), dot(normal, n * 3, normal, 0));
  return { centre, width, normal, side, gap };
}

function face(trace: ReturnType<typeof traceForm>, turns: number, facing: number, n: number) {
  const out = new Float32Array(n * 3);
  for (let s = 0; s < n; s++) {
    const angle = (s / n) * (TAU * turns - trace.gap) + TAU * facing;
    const c = Math.cos(angle);
    const d = Math.sin(angle);
    for (let axis = 0; axis < 3; axis++) {
      const i = s * 3 + axis;
      out[i] = c * trace.normal[i] + d * trace.side[i];
    }
  }
  return out;
}

function buildForms(n: number): Form[] {
  return FORM_NAMES.map((name) => {
    const { turns, facing, ...curve } = FORMS[name];
    const trace = traceForm(curve, n);
    return { centre: trace.centre, width: trace.width, facing: face(trace, turns, facing, n) };
  });
}

export interface RibbonPose {
  /** Position along FORM_NAMES: 0 is the first form, 1.5 halfway from the second to the third. */
  form: number;
  /** Extra wringing along the band, in radians. */
  wring: number;
  /** Phase of the slow movement that runs along the band, in turns. */
  drift: number;
  /** How far the entrance has got: the band grows from a thread to its full width. */
  bloom: number;
}

export interface Ribbon {
  position: Float32Array;
  normal: Float32Array;
  /** Grey per vertex: how much light reaches it past the rest of the band. */
  shade: Float32Array;
  index: Uint32Array;
  update(pose: RibbonPose): void;
}

const THICKNESS = 0.036;
/** How far the face is hollowed: a slight channel catches light across its width. */
const HOLLOW = 0.12;

/**
 * @param segments steps along the band
 * @param rim steps around its cross-section (even)
 */
export function createRibbon(segments: number, rim: number): Ribbon {
  const forms = buildForms(segments);
  const count = segments * rim;
  const position = new Float32Array(count * 3);
  const normal = new Float32Array(count * 3);
  const shade = new Float32Array(count * 3);
  const index = new Uint32Array(count * 6);

  for (let s = 0, o = 0; s < segments; s++) {
    for (let r = 0; r < rim; r++) {
      const a = s * rim + r;
      const b = s * rim + ((r + 1) % rim);
      const c = ((s + 1) % segments) * rim + r;
      const d = ((s + 1) % segments) * rim + ((r + 1) % rim);
      index.set([a, c, b, b, c, d], o);
      o += 6;
    }
  }

  // Cross-section: across the band (-1…1), through it (-1…1), and its outline's direction. Points
  // gather at the rounded edges, where the outline turns.
  const across = new Float32Array(rim);
  const through = new Float32Array(rim);
  for (let r = 0; r < rim; r++) {
    const angle = (r / rim) * TAU;
    const c = Math.cos(angle);
    const d = Math.sin(angle);
    across[r] = Math.sign(c) * Math.abs(c) ** 0.72;
    through[r] = Math.sign(d) * Math.abs(d) ** 0.5;
  }

  const centre = new Float32Array(segments * 3);
  const facing = new Float32Array(segments * 3);
  const tangent = new Float32Array(segments * 3);
  const side = new Float32Array(segments * 3);
  const width = new Float32Array(segments);
  const lit = new Float32Array(segments * 2);
  /** Points of the band compared with each other for the shading. */
  const stride = Math.max(1, Math.round(segments / 72));

  function shadeBand() {
    for (let s = 0; s < segments; s += stride) {
      const i = s * 3;
      let front = 0;
      let back = 0;
      for (let q = 0; q < segments; q += stride) {
        const apart = Math.min(Math.abs(q - s), segments - Math.abs(q - s)) / segments;
        if (apart < 0.07) continue;
        const j = q * 3;
        const x = centre[j] - centre[i];
        const y = centre[j + 1] - centre[i + 1];
        const z = centre[j + 2] - centre[i + 2];
        const squared = x * x + y * y + z * z + 0.05;
        const toward = (x * facing[i] + y * facing[i + 1] + z * facing[i + 2]) / Math.sqrt(squared);
        const cover = (width[q] * width[q] * Math.min(1, (apart - 0.07) * 14)) / squared;
        if (toward > 0) front += toward * cover;
        else back -= toward * cover;
      }
      lit[s * 2] = 1 / (1 + front * 0.62);
      lit[s * 2 + 1] = 1 / (1 + back * 0.62);
    }
    // Between the sampled points, blend.
    for (let s = 0; s < segments; s++) {
      const from = s - (s % stride);
      if (from === s) continue;
      const to = from + stride >= segments ? 0 : from + stride;
      const f = (s - from) / stride;
      for (let face = 0; face < 2; face++) {
        lit[s * 2 + face] = lit[from * 2 + face] * (1 - f) + lit[to * 2 + face] * f;
      }
    }
  }

  function update({ form, wring, drift, bloom }: RibbonPose) {
    const at = Math.min(Math.max(form, 0), forms.length - 1);
    const a = forms[Math.floor(at)];
    const b = forms[Math.min(Math.floor(at) + 1, forms.length - 1)];
    const f = at - Math.floor(at);
    for (let s = 0; s < segments; s++) {
      width[s] = (a.width[s] * (1 - f) + b.width[s] * f) * bloom;
      for (let i = s * 3; i < s * 3 + 3; i++) {
        centre[i] = a.centre[i] * (1 - f) + b.centre[i] * f;
        facing[i] = a.facing[i] * (1 - f) + b.facing[i] * f;
      }
    }
    // A slow swell travels along the band and moves it out and in.
    for (let s = 0; s < segments; s++) {
      const push = 0.045 * Math.sin(TAU * (2 * (s / segments) + drift));
      centre[s * 3] += facing[s * 3] * push;
      centre[s * 3 + 1] += facing[s * 3 + 1] * push;
      centre[s * 3 + 2] += facing[s * 3 + 2] * push;
    }
    tangents(centre, tangent, segments);
    for (let s = 0; s < segments; s++) {
      const i = s * 3;
      reject(facing, tangent, i);
      normalise(facing, i);
      cross(side, tangent, facing, i);
      const angle = wring * Math.sin(TAU * (s / segments + 0.15));
      if (angle) {
        const c = Math.cos(angle);
        const d = Math.sin(angle);
        for (let k = i; k < i + 3; k++) {
          const n0 = facing[k];
          const b0 = side[k];
          facing[k] = c * n0 + d * b0;
          side[k] = c * b0 - d * n0;
        }
      }
    }
    shadeBand();

    const thickness = THICKNESS * (0.35 + 0.65 * bloom);
    for (let s = 0; s < segments; s++) {
      const i = s * 3;
      const w = width[s];
      for (let r = 0; r < rim; r++) {
        const v = (s * rim + r) * 3;
        const u = across[r];
        const h = through[r] * thickness + HOLLOW * w * (u * u - 0.4);
        position[v] = centre[i] + side[i] * u * w + facing[i] * h;
        position[v + 1] = centre[i + 1] + side[i + 1] * u * w + facing[i + 1] * h;
        position[v + 2] = centre[i + 2] + side[i + 2] * u * w + facing[i + 2] * h;
        const front = through[r] * 0.5 + 0.5;
        const l = lit[s * 2] * front + lit[s * 2 + 1] * (1 - front);
        shade[v] = shade[v + 1] = shade[v + 2] = l;
      }
    }
    // Normals from the finished surface, so the swelling width and the hollow are included.
    for (let s = 0; s < segments; s++) {
      const before = ((s + segments - 1) % segments) * rim;
      const after = ((s + 1) % segments) * rim;
      for (let r = 0; r < rim; r++) {
        const v = (s * rim + r) * 3;
        const a0 = (after + r) * 3;
        const b0 = (before + r) * 3;
        const c0 = (s * rim + ((r + 1) % rim)) * 3;
        const d0 = (s * rim + ((r + rim - 1) % rim)) * 3;
        const ax = position[a0] - position[b0];
        const ay = position[a0 + 1] - position[b0 + 1];
        const az = position[a0 + 2] - position[b0 + 2];
        const bx = position[c0] - position[d0];
        const by = position[c0 + 1] - position[d0 + 1];
        const bz = position[c0 + 2] - position[d0 + 2];
        normal[v] = ay * bz - az * by;
        normal[v + 1] = az * bx - ax * bz;
        normal[v + 2] = ax * by - ay * bx;
        normalise(normal, v);
      }
    }
  }

  return { position, normal, shade, index, update };
}
