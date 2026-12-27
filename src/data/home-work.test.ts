import { describe, expect, it } from "vitest";
import { selectHomeWork } from "@/data/home-work";
import { makeProject } from "@/test/fixtures";

describe("selectHomeWork", () => {
  it("keeps the home page's order and names, whatever the projects' own order and slugs", () => {
    const work = selectHomeWork([
      makeProject({ slug: "gold", domain: "24k.az", name: "24K.az" }),
      makeProject({ slug: "other", domain: "example.az" }),
      makeProject({ slug: "p-1", domain: "WWW.Panorama.az", name: "Panorama" }),
    ]);
    expect(work.map(({ slug, title }) => [slug, title])).toEqual([
      ["p-1", "Panorama by ELIE SAAB"],
      ["gold", "24K"],
    ]);
  });
});
