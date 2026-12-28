/**
 * What the pages ask of the 3D object, and what the canvas reads: no three.js here, so pages stay
 * light. One object lives behind every page; it is never taken down between them, only re-formed.
 */

/** Forms the object can take (see forms.ts). "sig:<slug>" is a project's own. */
export type FormId =
  | "source"
  | "tower"
  | "graph"
  | "tunnel"
  | "knot"
  | "field"
  | "monogram"
  | "prompt"
  | "check"
  | "lost"
  | `sig:${string}`;

export interface Pose {
  /** Position in the window from its centre: 0.5 is the right or top edge. */
  x: number;
  y: number;
  /** Size relative to the window's shorter side. */
  scale: number;
  /** Rotation in radians. */
  rx: number;
  ry: number;
  rz: number;
  /** How far the pieces stand apart. */
  spread: number;
  /** 1 full strength, 0 sunk into the background (behind text). */
  light: number;
  /** Strength of the measuring frame around the object. */
  frame: number;
  /** 1: every piece is lit in the accent colour, not just the keywords. */
  glow: number;
}

export const REST: Pose = {
  x: 0,
  y: 0,
  scale: 1,
  rx: 0,
  ry: 0,
  rz: 0,
  spread: 0,
  light: 1,
  frame: 0,
  glow: 0,
};

export interface Shot extends Partial<Pose> {
  form: FormId;
}

/** A shot at a place on the page. */
export interface Cue extends Shot {
  /** The section with this data-scene. */
  scene: string;
  /** 0: the section's top is at the window's top; 1: its end is at the window's bottom. */
  at: number;
  /** What differs on phones. */
  narrow?: Partial<Shot>;
}

export interface Wanted {
  from: FormId;
  to: FormId;
  mix: number;
  pose: Pose;
}

type Reading = (state: { from: FormId; to: FormId; mix: number; pose: Pose }) => void;

function createWorld() {
  let wake: (() => void) | undefined;
  const readers = new Set<Reading>();
  const want: Wanted = { from: "source", to: "source", mix: 0, pose: { ...REST } };
  const world = {
    want,
    /** While set, the object leaves the page's choreography for this pose (page transitions). */
    hold: null as Partial<Pose> | null,
    /** A form chosen by hand (hovering a project, the hero's switch), over the page's own. */
    pick: null as FormId | null,
    /** Set on a new page: the object takes the shortest way round to its first pose. */
    unwind: false,
    pointer: { x: 0, y: 0, active: 0 },
    accent: "#c8f542",
    /** The first assembly, 0…1. */
    born: 0,
    /** Goes up by one for every sweep of light over the pieces. */
    pulses: 0,
    wake: () => wake?.(),
    onWake(draw: () => void) {
      wake = draw;
      return () => {
        if (wake === draw) wake = undefined;
      };
    },
    set(next: Partial<Omit<Wanted, "pose">> & { pose?: Partial<Pose> }) {
      if (next.from) want.from = next.from;
      if (next.to) want.to = next.to;
      if (next.mix !== undefined) want.mix = next.mix;
      if (next.pose) Object.assign(want.pose, next.pose);
      wake?.();
    },
    choose(form: FormId | null) {
      world.pick = form;
      wake?.();
    },
    pulse() {
      world.pulses++;
      wake?.();
    },
    /** Live values for the interface: called with what is on screen whenever it is drawn. */
    read(reader: Reading) {
      readers.add(reader);
      return () => void readers.delete(reader);
    },
    report(state: Parameters<Reading>[0]) {
      for (const reader of readers) reader(state);
    },
  };
  return world;
}

export const world = createWorld();

export interface PlacedCue {
  y: number;
  shot: Shot;
}

const ease = (t: number) => t * t * (3 - 2 * t);

/** The shot at scroll position `y`: between two cues, both their pose and their form are mixed. */
export function sample(cues: PlacedCue[], y: number): Wanted {
  const next = cues.findIndex((cue) => cue.y > y);
  const b = cues[next === -1 ? cues.length - 1 : next];
  const a = next === -1 ? b : cues[Math.max(0, next - 1)];
  const t = a === b ? 0 : ease((y - a.y) / Math.max(1, b.y - a.y));
  const pose = { ...REST };
  for (const key of Object.keys(REST) as (keyof Pose)[]) {
    const from = a.shot[key] ?? REST[key];
    pose[key] = from + ((b.shot[key] ?? REST[key]) - from) * t;
  }
  return { from: a.shot.form, to: b.shot.form, mix: a.shot.form === b.shot.form ? 0 : t, pose };
}

/** A morph on its way from one form to another. */
export interface Morph {
  from: FormId;
  to: FormId;
  mix: number;
}

/**
 * Moves `now` towards `want` without ever jumping: a morph under way is finished (to whichever end
 * is on the way) before one between other forms begins. Returns whether anything is left to do.
 */
export function advance(now: Morph, want: Morph, step: number): boolean {
  if (want.from === want.to && now.from === now.to && now.from === want.from) {
    now.mix = 0;
    return false;
  }
  if (now.from === want.to && now.to === want.from && now.from !== now.to) {
    [now.from, now.to, now.mix] = [now.to, now.from, 1 - now.mix];
  }
  if (now.from === want.from && now.to === want.to) {
    const gap = want.mix - now.mix;
    if (Math.abs(gap) < 0.0008) {
      now.mix = want.mix;
      return false;
    }
    now.mix += gap * (1 - Math.exp(-9 * step));
    return true;
  }
  const useful = (form: FormId) => form === want.from || form === want.to;
  const end = useful(now.to) ? 1 : useful(now.from) ? 0 : now.mix >= 0.5 ? 1 : 0;
  const speed = 1.25 * step;
  now.mix = end ? Math.min(1, now.mix + speed) : Math.max(0, now.mix - speed);
  if (now.mix === end || now.from === now.to) {
    const here = end ? now.to : now.from;
    const goal = want.mix >= 0.5 ? want.to : want.from;
    if (here === want.from) [now.from, now.to, now.mix] = [want.from, want.to, 0];
    else if (here === want.to) [now.from, now.to, now.mix] = [want.from, want.to, 1];
    else [now.from, now.to, now.mix] = [here, goal, 0];
  }
  return true;
}
