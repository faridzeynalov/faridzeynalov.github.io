import { describe, expect, it } from "vitest";
import { litColor } from "@/themes/developer-experience/lib/color";
import { formFor } from "@/themes/developer-experience/lib/routes";
import { SOURCE, tokenize } from "@/themes/developer-experience/lib/tokens";
import { createForms, createPaint } from "@/themes/developer-experience/world/forms";
import {
  advance,
  sample,
  type FormId,
  type Morph,
  type PlacedCue,
} from "@/themes/developer-experience/world/world";

const COUNT = 900;
const FORMS: FormId[] = [
  "source",
  "tower",
  "graph",
  "tunnel",
  "knot",
  "field",
  "monogram",
  "prompt",
  "check",
  "lost",
  "sig:24k",
  "sig:panorama",
];

describe("forms", () => {
  const formOf = createForms(COUNT);

  it.each(FORMS)("%s places every piece, within reach of the camera", (id) => {
    const { position, size, turn } = formOf(id);
    expect([position.length, size.length, turn.length]).toEqual([COUNT * 3, COUNT * 3, COUNT * 4]);
    for (const values of [position, size, turn]) expect(values.every(Number.isFinite)).toBe(true);
    expect(Math.max(...position.map(Math.abs))).toBeLessThan(12);
    expect(Math.min(...size)).toBeGreaterThanOrEqual(0);
  });

  it("cuts the monogram like the logo", () => {
    const { position, size } = formOf("monogram");
    // Whether a piece covers a point of the logo's 1396 × 1216 drawing.
    const inked = (x: number, y: number) => {
      const unit = 4 / 1183;
      const [px, py] = [(x - 696) * unit, (609 - y) * unit];
      return Array.from({ length: COUNT }, (_, i) => i).some(
        (i) =>
          Math.abs(position[i * 3] - px) < size[i * 3] / 2 + 0.03 &&
          Math.abs(position[i * 3 + 1] - py) < 4 / 23 / 2,
      );
    };
    // Stem, F's bar and arm, Z's bar, diagonal and foot; then the cuts between them.
    for (const [x, y] of [
      [120, 900],
      [500, 120],
      [400, 590],
      [1100, 120],
      [900, 700],
      [1200, 1100],
    ])
      expect(inked(x, y), `${x}, ${y}`).toBe(true);
    for (const [x, y] of [
      [715, 125],
      [252, 590],
      [400, 350],
      [400, 900],
      [1250, 700],
      [790, 1100],
    ])
      expect(inked(x, y), `${x}, ${y}`).toBe(false);
  });

  it("gives a project the same shape every time, and its own", () => {
    const again = createForms(COUNT)("sig:24k");
    expect(again.position).toEqual(formOf("sig:24k").position);
    expect(again.position).not.toEqual(formOf("sig:panorama").position);
  });

  it("paints every piece", () => {
    const { shade, lit, seed } = createPaint(COUNT);
    for (const values of [shade, lit, seed])
      expect(values.every((value) => value >= 0 && value <= 1)).toBe(true);
    expect(lit.some((value) => value > 0.5)).toBe(true);
  });
});

describe("sample", () => {
  const cues: PlacedCue[] = [
    { y: 0, shot: { form: "source", x: 0.2 } },
    { y: 1000, shot: { form: "tower", x: -0.2, light: 0.5 } },
  ];

  it("holds the first and last cue outside them", () => {
    expect(sample(cues, -50)).toMatchObject({ from: "source", pose: { x: 0.2, light: 1 } });
    expect(sample(cues, 5000)).toMatchObject({ to: "tower", pose: { x: -0.2, light: 0.5 } });
  });

  it("mixes pose and form between them", () => {
    const { from, to, mix, pose } = sample(cues, 500);
    expect([from, to, mix]).toEqual(["source", "tower", 0.5]);
    expect(pose.x).toBeCloseTo(0);
    expect(pose.light).toBeCloseTo(0.75);
  });
});

describe("advance", () => {
  const run = (now: Morph, want: Morph) => {
    let steps = 0;
    while (advance(now, want, 1 / 60) && steps < 2000) steps++;
    return steps;
  };

  it("arrives at any wanted form from any point of another morph", () => {
    for (const mix of [0, 0.3, 0.8, 1]) {
      const now: Morph = { from: "source", to: "tower", mix };
      expect(run(now, { from: "knot", to: "knot", mix: 0 })).toBeLessThan(400);
      expect([now.from, now.to]).toEqual(["knot", "knot"]);
    }
  });

  it("turns round when the page is scrolled back", () => {
    const now: Morph = { from: "source", to: "tower", mix: 0.6 };
    run(now, { from: "source", to: "tower", mix: 0.1 });
    expect(now.mix).toBeCloseTo(0.1, 2);
  });
});

describe("what the object is made of", () => {
  it("loses nothing of a line when it is coloured", () => {
    for (const line of SOURCE)
      expect(
        tokenize(line)
          .map((token) => token.text)
          .join(""),
      ).toBe(line);
  });

  it("knows each page's form in every language", () => {
    expect(formFor("/")).toBe("source");
    expect(formFor("/az")).toBe("source");
    expect(formFor("/ru/about")).toBe("knot");
    expect(formFor("/az/portfolio/24k")).toBe("sig:24k");
  });

  it("replaces project colours too dark or grey to glow", () => {
    expect(litColor("#222222")).toBe("#c8f542");
    expect(litColor("not a colour")).toBe("#c8f542");
    expect(litColor("#0a3d91")).toMatch(/^hsl\(2[01]\d, 82%/);
  });
});
