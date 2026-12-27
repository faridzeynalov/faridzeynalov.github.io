/** Where the sculpture is, how it is turned and lit, and which form it has. */
export interface Pose {
  /** Position in the window, from the centre: 0.5 is the right or top edge. */
  x: number;
  y: number;
  /** Size relative to the window's shorter side (1 = the resting size). */
  scale: number;
  /** The object's own rotation, in radians. */
  turnX: number;
  turnY: number;
  turnZ: number;
  /** The camera's orbit around it, in radians, and its distance. */
  orbit: number;
  lift: number;
  distance: number;
  /** Form along FORM_NAMES (0 fold, 1 wave, 2 column, 3 ring); fractions are in between. */
  form: number;
  wring: number;
  /** Rotation of the studio lights around the object, in radians, and their strength. */
  light: number;
  glow: number;
}

export const REST: Pose = {
  x: 0,
  y: 0,
  scale: 1,
  turnX: 0,
  turnY: 0,
  turnZ: 0,
  orbit: 0,
  lift: 0,
  distance: 9,
  form: 0,
  wring: 0,
  light: 0,
  glow: 1,
};

/**
 * What the page asks of the sculpture. Scroll choreography writes `pose`; the canvas reads it and
 * eases towards it, and only draws while something is still moving.
 */
export interface Stage {
  pose: Pose;
  /** Pointer position from the centre of the window, -1…1. */
  pointer: { x: number; y: number };
  /** The entrance, 0…1: the band opens from a thread to its full width while it turns into place. */
  entrance: number;
  /** Asks for a new frame. */
  wake: () => void;
  /** The canvas answers those requests here, until the returned function is called. */
  onWake: (draw: () => void) => () => void;
}

export function createStage(pose: Partial<Pose> = {}): Stage {
  let draw: (() => void) | undefined;
  return {
    pose: { ...REST, ...pose },
    pointer: { x: 0, y: 0 },
    entrance: 1,
    wake: () => draw?.(),
    onWake: (next) => {
      draw = next;
      return () => {
        if (draw === next) draw = undefined;
      };
    },
  };
}
