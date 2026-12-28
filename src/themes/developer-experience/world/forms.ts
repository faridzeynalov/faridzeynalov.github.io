import { LOGO_PATH } from "@/components/layout/logo-path";
import { Matrix4, Quaternion, Vector3 } from "three";
import { SOURCE, tokenize, type TokenKind } from "@/themes/developer-experience/lib/tokens";
import type { FormId } from "@/themes/developer-experience/world/world";

/** One arrangement of the object's pieces: where each stands, how it is turned, how large it is. */
export interface Form {
  position: Float32Array;
  turn: Float32Array;
  size: Float32Array;
}

/** What stays with a piece whatever the form: its brightness (0…1) and whether it is lit. */
export interface Paint {
  shade: Float32Array;
  lit: Float32Array;
  seed: Float32Array;
}

type Vec = [number, number, number];

export function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hash(text: string) {
  let h = 2166136261;
  for (const letter of text) h = Math.imul(h ^ letter.codePointAt(0)!, 16777619);
  return h >>> 0;
}

const TAU = Math.PI * 2;
const UP = new Vector3(0, 1, 0);
const identity = new Quaternion();

class Builder implements Form {
  position: Float32Array;
  turn: Float32Array;
  size: Float32Array;
  constructor(readonly count: number) {
    this.position = new Float32Array(count * 3);
    this.turn = new Float32Array(count * 4);
    this.size = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) this.turn[i * 4 + 3] = 1;
  }
  place(i: number, position: Vec | Vector3, size: Vec, turn: Quaternion = identity) {
    if (i >= this.count) return;
    this.position.set(Array.isArray(position) ? position : position.toArray(), i * 3);
    this.size.set(size, i * 3);
    this.turn.set([turn.x, turn.y, turn.z, turn.w], i * 4);
  }
}

const basis = new Matrix4();
/** The rotation that lays a piece's length along `along`, its flat side facing `out`. */
function facing(along: Vector3, out: Vector3) {
  const x = along.clone().normalize();
  const y = out.clone().cross(x).normalize();
  const z = x.clone().cross(y).normalize();
  return new Quaternion().setFromRotationMatrix(basis.makeBasis(x, y, z));
}

/* ---------- Source: sheets of code, one bar per word ---------- */

const CELL = 0.108;
const LINE = 0.205;
const SHADES: Record<TokenKind, number> = {
  keyword: 0.95,
  call: 0.95,
  name: 0.62,
  string: 0.8,
  number: 0.8,
  comment: 0.26,
  mark: 0.4,
  space: 0,
};

const words = SOURCE.flatMap((line, row) => {
  let column = 0;
  return tokenize(line).flatMap(({ text, kind }) => {
    const at = column;
    column += text.length;
    return kind === "space" ? [] : [{ row, column: at, length: text.length, kind }];
  });
});

function source(count: number) {
  const form = new Builder(count);
  for (let i = 0; i < count; i++) {
    const { row, column, length } = words[i % words.length];
    const layer = Math.floor(i / words.length);
    form.place(
      i,
      [
        (column + length / 2) * CELL - 3.1,
        (SOURCE.length / 2 - row) * LINE - 0.1,
        1.1 - layer * 0.7,
      ],
      [Math.max(0.06, length * CELL - 0.035), 0.1, 0.06],
    );
  }
  return form;
}

/* ---------- Tower: floors of a turning building ---------- */

function tower(count: number) {
  const form = new Builder(count);
  const each = 24;
  const floors = Math.ceil(count / each);
  const at = (angle: number, radius: number) => {
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    const square = (v: number) => Math.sign(v) * Math.abs(v) ** 0.55;
    return new Vector3(square(c) * radius, 0, square(s) * radius);
  };
  for (let i = 0; i < count; i++) {
    const t = Math.floor(i / each) / (floors - 1);
    const radius = 1.42 * (1 - 0.42 * t ** 1.4) * (1 + 0.1 * Math.sin(t * 7));
    const twist = t * 2.1;
    const angle = ((i % each) / each) * TAU;
    const half = Math.PI / each;
    const a = at(angle - half, radius).applyAxisAngle(UP, twist);
    const b = at(angle + half, radius).applyAxisAngle(UP, twist);
    const middle = a.clone().add(b).multiplyScalar(0.5);
    const along = b.clone().sub(a);
    const out = middle.clone().setY(0);
    middle.y = (t - 0.5) * 6.6;
    form.place(i, middle, [along.length() * 0.86, 0.045, 0.2], facing(along, out));
  }
  return form;
}

/* ---------- Graph: modules and what they import ---------- */

function graph(count: number) {
  const form = new Builder(count);
  const next = random(11);
  const nodes = Array.from({ length: 15 }, (_, i) => {
    if (i === 0) return new Vector3();
    const y = 1 - (i / 14) * 2 + 0.07;
    const ring = Math.sqrt(Math.max(0, 1 - y * y));
    const angle = i * 2.39996;
    return new Vector3(Math.cos(angle) * ring, y * 0.86, Math.sin(angle) * ring).multiplyScalar(
      2.2 + next() * 0.9,
    );
  });
  const edges: [Vector3, Vector3][] = nodes.slice(1).map((node, i) => {
    const nearest = nodes
      .slice(1)
      .filter((other) => other !== node)
      .sort((a, b) => a.distanceTo(node) - b.distanceTo(node));
    return [node, i % 3 === 0 ? nodes[0] : nearest[i % 2]];
  });
  edges.push(...nodes.slice(1, 8).map((node): [Vector3, Vector3] => [nodes[0], node]));
  const cubes = Math.floor(count * 0.56);
  const per = Math.ceil(cubes / (nodes.length + 2));
  let i = 0;
  nodes.forEach((node, n) => {
    const amount = n === 0 ? per * 3 : per;
    const side = Math.ceil(Math.cbrt(amount));
    const step = n === 0 ? 0.24 : 0.17;
    for (let k = 0; k < amount && i < cubes; k++, i++) {
      const cell = new Vector3(
        k % side,
        Math.floor(k / side) % side,
        Math.floor(k / side / side),
      ).subScalar((side - 1) / 2);
      const size = step * (0.45 + next() * 0.4);
      form.place(i, cell.multiplyScalar(step).add(node), [size, size, size]);
    }
  });
  const rest = count - i;
  for (let k = 0; k < rest; k++, i++) {
    const [a, b] = edges[k % edges.length];
    const parts = Math.ceil(rest / edges.length);
    const along = b.clone().sub(a);
    const t = (Math.floor(k / edges.length) + 0.5) / parts;
    form.place(
      i,
      a.clone().addScaledVector(along, t),
      [(along.length() / parts) * 0.62, 0.022, 0.022],
      facing(along, Math.abs(along.y) > 0.9 * along.length() ? new Vector3(1, 0, 0) : UP),
    );
  }
  return form;
}

/* ---------- Tunnel: frame after frame, to fly through ---------- */

function tunnel(count: number) {
  const form = new Builder(count);
  const next = random(5);
  const frames = 18;
  const per = Math.ceil(count / frames);
  for (let i = 0; i < count; i++) {
    const frame = Math.floor(i / per);
    const along = ((i % per) + 0.5) / per;
    const side = Math.floor(along * 4);
    const t = along * 4 - side - 0.5;
    const half = 1.9;
    const turn = new Quaternion().setFromAxisAngle(
      new Vector3(0, 0, 1),
      frame * 0.115 + (side * Math.PI) / 2,
    );
    const length = ((half * 2) / (per / 4)) * (0.55 + next() * 0.4);
    form.place(
      i,
      new Vector3(t * half * 2, half, 3.4 - frame * 0.78).applyQuaternion(turn),
      [length, 0.05, 0.16],
      turn,
    );
  }
  return form;
}

/* ---------- Knot: a loop without an end ---------- */

function knot(count: number) {
  const form = new Builder(count);
  const at = (t: number) => {
    const u = t * TAU;
    const r = 1 + 0.42 * Math.cos(3 * u);
    return new Vector3(
      r * Math.cos(2 * u),
      r * Math.sin(2 * u),
      0.62 * Math.sin(3 * u),
    ).multiplyScalar(1.95);
  };
  for (let i = 0; i < count; i++) {
    const t = i / count;
    const here = at(t);
    const forward = at(t + 0.001)
      .sub(here)
      .normalize();
    const out = here.clone().setZ(0).normalize();
    const across = forward
      .clone()
      .cross(out)
      .applyAxisAngle(forward, t * TAU * 2.5);
    const wide = 0.62 + 0.34 * Math.sin(t * TAU * 6);
    form.place(i, here, [wide, 0.03, 0.05], facing(across, forward));
  }
  return form;
}

/* ---------- Field: a floor of columns, rolling ---------- */

function field(count: number) {
  const form = new Builder(count);
  const columns = Math.ceil(Math.sqrt(count * 1.7));
  const rows = Math.ceil(count / columns);
  for (let i = 0; i < count; i++) {
    const x = (i % columns) / (columns - 1) - 0.5;
    const z = Math.floor(i / columns) / (rows - 1) - 0.5;
    const height =
      0.12 +
      0.75 * (0.5 + 0.5 * Math.sin(x * 9 + z * 4)) * (0.5 + 0.5 * Math.cos(z * 8 - x * 3)) +
      0.9 * Math.exp(-((x - 0.12) ** 2 + (z + 0.05) ** 2) * 26);
    form.place(i, [x * 7.4, height / 2 - 0.7, z * 4.6], [0.1, height, 0.1]);
  }
  return form;
}

/* ---------- Letters, each stroke made of lines of words ---------- */

/** For a height 0 (top) … 1, the stretches of the line that are inked: [from, to] in letter units. */
type Glyph = (y: number) => [number, number][];

const CHEVRON: Glyph = (y) => {
  const left = 0.62 * (1 - Math.abs(y - 0.5) * 2);
  return [[left, left + 0.36]];
};
const CARET: Glyph = (y) => (y > 0.82 ? [[0.1, 1.05]] : []);
const CHECK: Glyph = (y) => {
  const long = 0.27 + (1 - y) * 0.6;
  if (y < 0.5) return [[long, long + 0.25]];
  // The short stroke runs into the long one at the foot.
  const short = (y - 0.5) * 0.6;
  return short + 0.25 < long
    ? [
        [short, short + 0.25],
        [long, long + 0.25],
      ]
    : [[short, long + 0.25]];
};
const FOUR: Glyph = (y) =>
  y < 0.52
    ? [
        [0, 0.28],
        [0.66, 0.94],
      ]
    : y < 0.7
      ? [[0, 1.05]]
      : [[0.66, 0.94]];
const ZERO: Glyph = (y) =>
  y < 0.18 || y > 0.82
    ? [[0.08, 0.92]]
    : [
        [0, 0.28],
        [0.72, 1],
      ];

function letters(count: number, glyphs: Glyph[], wide: number, tall: number, loose = 0) {
  const rows = 17;
  const gap = 0.32;
  const total = glyphs.length + gap * (glyphs.length - 1);
  const inked = Array.from({ length: rows }, (_, row) =>
    glyphs.flatMap((glyph, g) =>
      glyph((row + 0.5) / rows).map(([from, to]): [number, number] => [
        (from + g * (1 + gap) - total / 2) * wide,
        (to + g * (1 + gap) - total / 2) * wide,
      ]),
    ),
  );
  return written(count, inked, tall, { loose });
}

/** The logo itself, read off its drawing line by line. */
function monogram(count: number) {
  const outlines = LOGO_PATH.split("M")
    .slice(1)
    .map((part) => {
      const points: [number, number][] = [];
      for (const [, command, list] of `L${part}`.matchAll(/([LC])([^LC]+)/g)) {
        const n = list.match(/-?[\d.]+/g)!.map(Number);
        if (command === "L") {
          for (let k = 0; k < n.length; k += 2) points.push([n[k], n[k + 1]]);
          continue;
        }
        for (let k = 0; k < n.length; k += 6) {
          const [x, y] = points.at(-1)!;
          for (let step = 1; step <= 8; step++) {
            const t = step / 8;
            const u = 1 - t;
            const curve = (a: number, b: number, c: number, d: number) =>
              u ** 3 * a + 3 * u * u * t * b + 3 * u * t * t * c + t ** 3 * d;
            points.push([
              curve(x, n[k], n[k + 2], n[k + 4]),
              curve(y, n[k + 1], n[k + 3], n[k + 5]),
            ]);
          }
        }
      }
      return points;
    });
  const all = outlines.flat();
  const [left, right] = [Math.min(...all.map(([x]) => x)), Math.max(...all.map(([x]) => x))];
  const [top, foot] = [Math.min(...all.map(([, y]) => y)), Math.max(...all.map(([, y]) => y))];
  // So many lines that the drawing's level edges fall between two of them.
  const rows = 23;
  const tall = 4;
  const unit = tall / (foot - top);
  const inked = Array.from({ length: rows }, (_, row) => {
    const y = top + ((row + 0.5) / rows) * (foot - top);
    return outlines.flatMap((points) => {
      const crossings = points
        .flatMap(([x1, y1], k) => {
          const [x2, y2] = points[(k + 1) % points.length];
          return y1 > y !== y2 > y ? [x1 + ((y - y1) / (y2 - y1)) * (x2 - x1)] : [];
        })
        .sort((a, b) => a - b)
        .map((x) => (x - (left + right) / 2) * unit);
      return Array.from({ length: crossings.length / 2 }, (_, k): [number, number] => [
        crossings[k * 2],
        crossings[k * 2 + 1],
      ]);
    });
  });
  // Shallow and closely set, so that the thin cuts between its parts stay open from the side.
  return written(count, inked, tall, { deep: 0.16, dense: 0.8 });
}

/** Fills the inked stretches of each line, [from, to], with words, several layers deep. */
function written(
  count: number,
  inked: [number, number][][],
  tall: number,
  { loose = 0, deep = 0.24, dense = 0.62 },
) {
  const form = new Builder(count);
  const next = random(23);
  const rows = inked.length;
  const length = inked.flat().reduce((sum, [from, to]) => sum + to - from, 0);
  const layers = 4;
  // Words as long as it takes for every piece to find a place.
  const mean = (length * layers) / count;
  let i = 0;
  for (let layer = 0; layer < layers; layer++) {
    for (let row = 0; row < rows; row++) {
      for (const [from, to] of inked[row]) {
        const width = to - from;
        const parts = Math.max(1, Math.round(width / mean));
        const cuts = Array.from({ length: parts }, () => 0.5 + next());
        const sum = cuts.reduce((a, b) => a + b, 0);
        let x = from;
        for (const cut of cuts) {
          const size = (cut / sum) * width;
          const away = next() < loose ? 1 : 0;
          form.place(
            i++,
            [
              x + size / 2 + away * (next() - 0.35) * 3.4,
              (0.5 - (row + 0.5) / rows) * tall + away * (next() - 0.6) * 3,
              (layer - (layers - 1) / 2) * deep + away * (next() - 0.5) * 3,
            ],
            [Math.max(0.03, size - 0.035), (tall / rows) * dense, 0.13],
            away
              ? new Quaternion(next() - 0.5, next() - 0.5, next() - 0.5, 0.6).normalize()
              : identity,
          );
          x += size;
        }
      }
    }
  }
  // Rounding leaves a few over: they stand in the back, a hair behind the last layer.
  for (let k = 0; i < count; i++, k++) {
    const from = (k * 7) % Math.max(1, i - k);
    form.position.copyWithin(i * 3, from * 3, from * 3 + 3);
    form.position[i * 3 + 2] -= 0.06;
    form.size.set([0.02, 0.02, 0.02], i * 3);
  }
  return form;
}

/* ---------- Signatures: one shape per project, grown from its address ---------- */

function signature(count: number, slug: string) {
  const form = new Builder(count);
  const next = random(hash(slug));
  const kind = hash(slug) % 5;
  const pick = (from: number, to: number) => from + next() * (to - from);

  if (kind === 0) {
    // A superformula solid.
    const m = Math.round(pick(3, 9));
    const [n1, n2] = [pick(0.5, 2.4), pick(0.8, 2.6)];
    const wave = (angle: number, k: number) =>
      (Math.abs(Math.cos((k * angle) / 4)) ** n2 + Math.abs(Math.sin((k * angle) / 4)) ** n2) **
      (-1 / n1);
    const rows = 26;
    const per = Math.ceil(count / rows);
    for (let i = 0; i < count; i++) {
      const lat = ((Math.floor(i / per) + 0.5) / rows - 0.5) * Math.PI;
      const lon = ((i % per) / per) * TAU - Math.PI;
      const [r1, r2] = [Math.min(1.6, wave(lon, m)), Math.min(1.5, wave(lat, 4))];
      const at = new Vector3(
        r1 * Math.cos(lon) * r2 * Math.cos(lat),
        r2 * Math.sin(lat) * 1.1,
        r1 * Math.sin(lon) * r2 * Math.cos(lat),
      ).multiplyScalar(2);
      const along = new Vector3(-Math.sin(lon), 0, Math.cos(lon));
      const length = (TAU * 2 * Math.cos(lat)) / per;
      form.place(i, at, [length * 0.8, 0.05, 0.12], facing(along, at.clone().normalize()));
    }
  } else if (kind === 1) {
    // Polygon plates on a turning spine.
    const sides = Math.round(pick(3, 6));
    const twist = pick(0.6, 2.4) * (next() < 0.5 ? -1 : 1);
    const plates = 16;
    const per = Math.ceil(count / plates);
    for (let i = 0; i < count; i++) {
      const t = Math.floor(i / per) / (plates - 1);
      const along = ((i % per) + 0.5) / per;
      const side = Math.floor(along * sides);
      const radius = 1.2 + 0.75 * Math.sin(t * Math.PI) ** 1.5;
      const inner = radius * Math.cos(Math.PI / sides);
      const edge = 2 * radius * Math.sin(Math.PI / sides);
      const turn = new Quaternion().setFromAxisAngle(UP, (side / sides) * TAU + t * twist);
      const at = new Vector3((along * sides - side - 0.5) * edge, (t - 0.5) * 4.6, inner);
      form.place(
        i,
        at.applyQuaternion(turn),
        [(edge / (per / sides)) * 0.82, 0.06, 0.34 * (1 - 0.5 * t)],
        turn,
      );
    }
  } else if (kind === 2) {
    // A seed head: pieces on a spiral, rising towards the middle.
    const rise = pick(0.7, 1.9);
    const waves = Math.round(pick(1, 4));
    for (let i = 0; i < count; i++) {
      const t = Math.sqrt((i + 0.5) / count);
      const angle = i * 2.39996;
      const lift = rise * Math.cos(t * Math.PI * waves) * (1 - t * 0.4);
      const height = 0.12 + 0.5 * (1 - t);
      const at = new Vector3(
        Math.cos(angle) * t * 2.5,
        lift * 0.8 - 0.1,
        Math.sin(angle) * t * 2.5,
      );
      form.place(
        i,
        at,
        [0.13, height, 0.05],
        new Quaternion().setFromAxisAngle(UP, -angle + Math.PI / 2),
      );
    }
  } else if (kind === 3) {
    // Rings inside rings, each tilted a little further.
    const rings = Math.round(pick(7, 12));
    const tilt = pick(0.14, 0.42);
    const per = Math.ceil(count / rings);
    for (let i = 0; i < count; i++) {
      const ring = Math.floor(i / per);
      const radius = 0.7 + (ring / rings) * 1.95;
      const angle = ((i % per) / per) * TAU;
      const turn = new Quaternion()
        .setFromAxisAngle(new Vector3(1, 0, 0), ring * tilt)
        .multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), angle));
      form.place(
        i,
        new Vector3(0, radius, 0).applyQuaternion(turn),
        [((TAU * radius) / per) * 0.7, 0.05, 0.26],
        turn,
      );
    }
  } else {
    // A block with rooms cut out of it.
    const side = Math.ceil(Math.cbrt(count * 1.9));
    const step = 3.5 / side;
    const [fx, fy, fz] = [pick(1, 2.4), pick(1, 2.4), pick(1, 2.4)];
    const cells: { at: Vector3; inside: number }[] = [];
    for (let c = 0; c < side ** 3; c++) {
      const at = new Vector3(c % side, Math.floor(c / side) % side, Math.floor(c / side / side))
        .addScalar(0.5)
        .divideScalar(side)
        .subScalar(0.5);
      const [x, y, z] = [at.x * TAU * fx, at.y * TAU * fy, at.z * TAU * fz];
      const gyroid =
        Math.sin(x) * Math.cos(y) + Math.sin(y) * Math.cos(z) + Math.sin(z) * Math.cos(x);
      cells.push({ at: at.multiplyScalar(3.5), inside: Math.abs(gyroid) });
    }
    cells.sort((a, b) => a.inside - b.inside);
    for (let i = 0; i < count; i++)
      form.place(i, cells[i].at, [step * 0.86, step * 0.5, step * 0.5]);
  }
  return form;
}

/* ---------- */

const builders: Record<Exclude<FormId, `sig:${string}`>, (count: number) => Form> = {
  source,
  tower,
  graph,
  tunnel,
  knot,
  field,
  monogram,
  prompt: (count) => letters(count, [CHEVRON, CARET], 2.3, 3.1),
  check: (count) => letters(count, [CHECK], 5, 3.7),
  lost: (count) => letters(count, [FOUR, ZERO, FOUR], 1.75, 2.9, 0.2),
};

/** Builds each form once, the first time it is asked for. */
export function createForms(count: number) {
  const made = new Map<FormId, Form>();
  return (id: FormId) => {
    let form = made.get(id);
    if (!form) {
      form = id.startsWith("sig:")
        ? signature(count, id.slice(4))
        : builders[id as keyof typeof builders](count);
      made.set(id, form);
    }
    return form;
  };
}

export function createPaint(count: number): Paint {
  const next = random(3);
  const paint = {
    shade: new Float32Array(count),
    lit: new Float32Array(count),
    seed: new Float32Array(count),
  };
  for (let i = 0; i < count; i++) {
    const { kind } = words[i % words.length];
    const front = i < words.length;
    paint.seed[i] = next();
    paint.shade[i] = front ? SHADES[kind] : 0.07 + next() * 0.12;
    paint.lit[i] = front ? Number(kind === "keyword") : Number(next() < 0.025);
  }
  return paint;
}
