import { describe, expect, it } from "vitest";
import { createRibbon, FORM_NAMES } from "@/themes/luxury-editorial/components/sculpture/ribbon";

const SEGMENTS = 240;
const RIM = 12;
/** Every form and the way between them, in eighths. */
const steps = Array.from({ length: (FORM_NAMES.length - 1) * 8 + 1 }, (_, i) => i / 8);

describe("ribbon", () => {
  const ribbon = createRibbon(SEGMENTS, RIM);
  const { position, index } = ribbon;

  it.each(steps)("is a clean band at form %f", (form) => {
    ribbon.update({ form, wring: 0.35, drift: 0.2, bloom: 1 });
    expect(position.every(Number.isFinite)).toBe(true);
    expect(ribbon.normal.every(Number.isFinite)).toBe(true);

    // A crease is where one edge runs backwards while the band goes on.
    const vertex = (segment: number, rim: number, axis: number) =>
      position[((segment % SEGMENTS) * RIM + rim) * 3 + axis];
    let tightest = Infinity;
    for (let s = 0; s < SEGMENTS; s++) {
      const step = (rim: number) =>
        [0, 1, 2].map((axis) => vertex(s + 1, rim, axis) - vertex(s, rim, axis));
      const left = step(0);
      const right = step(RIM / 2);
      const middle = left.map((value, axis) => (value + right[axis]) / 2);
      const along = middle.reduce((sum, value) => sum + value * value, 0);
      for (const edge of [left, right]) {
        const forward = edge.reduce((sum, value, axis) => sum + value * middle[axis], 0);
        tightest = Math.min(tightest, forward / along);
      }
    }
    expect(tightest).toBeGreaterThan(0.2);
  });

  it("faces outwards", () => {
    ribbon.update({ form: 0, wring: 0, drift: 0, bloom: 1 });
    let volume = 0;
    for (let i = 0; i < index.length; i += 3) {
      const [a, b, c] = [index[i] * 3, index[i + 1] * 3, index[i + 2] * 3];
      volume +=
        position[a] * (position[b + 1] * position[c + 2] - position[b + 2] * position[c + 1]) +
        position[a + 1] * (position[b + 2] * position[c] - position[b] * position[c + 2]) +
        position[a + 2] * (position[b] * position[c + 1] - position[b + 1] * position[c]);
    }
    expect(volume).toBeGreaterThan(0);
  });
});
