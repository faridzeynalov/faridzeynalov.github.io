"use client";

import { useSyncExternalStore } from "react";
import { createRibbon } from "@/themes/luxury-editorial/components/sculpture/ribbon";

const LINES = 11;
const STEPS = 160;
/** Points around the cross-section; the first half of them runs across one face. */
const RIM = (LINES - 1) * 2;

let drawing: string[] | null = null;

/** The hero form as contour lines, projected flat. */
function contours() {
  if (drawing) return drawing;
  const ribbon = createRibbon(STEPS, RIM);
  ribbon.update({ form: 0, wring: 0, drift: 0, bloom: 1 });
  drawing = Array.from({ length: LINES }, (_, line) => {
    const points = Array.from({ length: STEPS }, (_, step) => {
      const i = (step * RIM + line) * 3;
      return `${(ribbon.position[i] * 100).toFixed(1)} ${(-ribbon.position[i + 1] * 100).toFixed(1)}`;
    });
    return `M${points.join("L")}Z`;
  });
  return drawing;
}

const never = () => () => {};
const none: string[] = [];

/** For browsers without WebGL: the same sculpture as a line drawing, worked out from its geometry. */
export function FlatRibbon() {
  const lines = useSyncExternalStore(never, contours, () => none);
  return (
    <svg viewBox="-260 -260 520 520" className="flat-ribbon" aria-hidden>
      {lines.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
