import type { Pose } from "@/themes/luxury-editorial/components/sculpture/pose";

export type SceneName = "hero" | "work" | "about" | "skills" | "contact";

export interface Cue {
  scene: SceneName;
  /** Where in the scene: 0 when its top meets the window's top, 1 when its end meets the bottom. */
  at: number;
  /** What changes by then; everything else stays as the cue before left it. */
  pose: Partial<Pose>;
  ease?: string;
}

/**
 * The sculpture's route through the page. One list for the whole scroll, so it is always somewhere
 * between two cues and never jumps from one section's animation to the next.
 */
export const WIDE_CUES: Cue[] = [
  // Beside the name: "Farid" passes behind it, "Zeynalov" in front.
  { scene: "hero", at: 0, pose: { x: 0.15, y: 0.03, scale: 1.12, turnY: -0.1, light: 0 } },
  {
    scene: "hero",
    at: 0.45,
    pose: { x: 0.2, y: 0, scale: 1.5, turnY: 0.9, turnX: 0.2, orbit: 0.35, light: 0.9 },
  },
  // Comes close, sideways, as the statement is read.
  {
    scene: "hero",
    at: 1,
    pose: { x: 0.24, y: 0.04, scale: 1.3, turnY: 1.7, turnX: 0.1, lift: 0.2, light: 1.7 },
  },
  // Unfurls across the window behind the project names, and rolls slowly past them.
  {
    scene: "work",
    at: 0.04,
    pose: {
      form: 1,
      x: 0.08,
      y: 0,
      scale: 1.05,
      turnY: 2.2,
      turnX: 0.25,
      orbit: 0,
      lift: 0.1,
      light: 2.05,
    },
  },
  {
    scene: "work",
    at: 0.5,
    pose: { x: 0.16, scale: 1.2, turnY: 3.4, turnZ: 0.5, orbit: 0.3, wring: 0.35, light: 4 },
    ease: "none",
  },
  {
    scene: "work",
    at: 0.97,
    pose: { x: 0.06, scale: 1.05, turnY: 5, turnZ: 0.1, orbit: 0, wring: 0, light: 5.6 },
    ease: "none",
  },
  // Stands up into a column beside the statement.
  {
    scene: "about",
    at: 0.02,
    pose: {
      form: 2,
      x: 0.29,
      y: 0,
      scale: 1.06,
      turnY: 6.3,
      turnX: 0,
      turnZ: 0,
      lift: 0,
      light: 6.3,
    },
  },
  { scene: "about", at: 0.34, pose: { x: 0.3, turnY: 7.3, wring: 0.3, light: 7 }, ease: "none" },
  // Between the two numbers.
  {
    scene: "about",
    at: 0.5,
    pose: { x: 0, scale: 1.3, turnY: 8.4, turnZ: -0.35, orbit: 0.4, wring: 0, light: 8 },
  },
  {
    scene: "about",
    at: 0.68,
    pose: { x: -0.02, scale: 1.2, turnY: 9.4, turnZ: -0.2, light: 8.8 },
    ease: "none",
  },
  // Steps back to let the career list be read.
  {
    scene: "about",
    at: 0.9,
    pose: { x: 0.38, y: 0.08, scale: 0.78, turnY: 10.4, turnZ: 0, orbit: 0, glow: 0.8, light: 9.4 },
  },
  // The skills run past in front of it and behind it.
  {
    scene: "skills",
    at: 0.05,
    pose: {
      x: 0.02,
      y: 0,
      form: 2.5,
      scale: 1.25,
      turnY: 11.6,
      turnX: 0.3,
      turnZ: 0.6,
      glow: 1,
      light: 10.4,
    },
  },
  {
    scene: "skills",
    at: 0.95,
    pose: { x: 0.02, form: 2.7, turnY: 13, turnZ: 1.2, light: 11.8 },
    ease: "none",
  },
  // Closes into a ring around the last words, and is still turning there when the page ends.
  {
    scene: "contact",
    at: 0.45,
    pose: {
      form: 3,
      x: 0.22,
      y: 0.02,
      scale: 1.12,
      turnX: 0.12,
      turnY: 12.7,
      turnZ: 1.6,
      light: 13,
    },
  },
  { scene: "contact", at: 1, pose: { turnY: 12.8, turnZ: 2.15, light: 14.2 }, ease: "none" },
];

/** Phones: the same story on a narrow stage. It stays near the middle and lets the text lead. */
export const NARROW_CUES: Cue[] = [
  { scene: "hero", at: 0, pose: { x: 0.1, y: 0.03, scale: 1.12, turnY: -0.1, light: 0 } },
  {
    scene: "hero",
    at: 0.45,
    pose: { x: 0.12, y: 0.14, scale: 1.3, turnY: 0.9, turnX: 0.2, orbit: 0.3, light: 0.9 },
  },
  { scene: "hero", at: 1, pose: { x: 0.1, y: 0.2, scale: 1.15, turnY: 1.7, light: 1.7 } },
  {
    scene: "work",
    at: 0.04,
    pose: {
      form: 1,
      x: 0,
      y: 0.02,
      scale: 0.95,
      turnY: 2.2,
      turnX: 0.3,
      turnZ: 0.9,
      orbit: 0,
      light: 2.4,
    },
  },
  { scene: "work", at: 0.97, pose: { turnY: 4.6, turnZ: 1.5, wring: 0.2, light: 5 }, ease: "none" },
  {
    scene: "about",
    at: 0.02,
    pose: {
      form: 2,
      x: 0.16,
      y: 0.2,
      scale: 1.0,
      turnY: 6.3,
      turnX: 0,
      turnZ: 0.2,
      wring: 0,
      light: 6.3,
    },
  },
  { scene: "about", at: 0.34, pose: { turnY: 7.3, light: 7 }, ease: "none" },
  { scene: "about", at: 0.5, pose: { x: 0, y: 0, scale: 1.3, turnY: 8.4, turnZ: -0.35, light: 8 } },
  { scene: "about", at: 0.68, pose: { turnY: 9.4, light: 8.8 }, ease: "none" },
  {
    scene: "about",
    at: 0.86,
    pose: { x: 0.42, y: 0.22, scale: 0.9, turnY: 10.4, turnZ: 0, glow: 0.45, light: 9.4 },
  },
  {
    scene: "skills",
    at: 0.05,
    pose: {
      x: 0,
      y: 0,
      form: 2.5,
      scale: 1.3,
      turnY: 11.6,
      turnX: 0.3,
      turnZ: 0.6,
      glow: 1,
      light: 10.4,
    },
  },
  {
    scene: "skills",
    at: 0.95,
    pose: { form: 2.7, turnY: 13, turnZ: 1.2, light: 11.8 },
    ease: "none",
  },
  {
    scene: "contact",
    at: 0.45,
    pose: {
      form: 3,
      x: 0.06,
      y: 0.03,
      scale: 1.08,
      turnX: 0.12,
      turnY: 12.7,
      turnZ: 1.6,
      light: 13,
    },
  },
  { scene: "contact", at: 1, pose: { turnZ: 2.15, light: 14.2 }, ease: "none" },
];
