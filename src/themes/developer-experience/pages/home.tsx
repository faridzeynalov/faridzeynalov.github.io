import { getTranslations } from "next-intl/server";
import { selectHomeWork } from "@/data/home-work";
import { getIndustryNames, getPageSwitches, getProjects } from "@/lib/cms";
import { Ending } from "@/themes/developer-experience/components/ending";
import { About } from "@/themes/developer-experience/components/home/about";
import { Compile } from "@/themes/developer-experience/components/home/compile";
import { Hero } from "@/themes/developer-experience/components/home/hero";
import { Skills } from "@/themes/developer-experience/components/home/skills";
import { Work } from "@/themes/developer-experience/components/home/work";
import { Choreography } from "@/themes/developer-experience/world/choreography";
import type { Cue } from "@/themes/developer-experience/world/world";
import type { ThemePageProps } from "@/themes/types";

/** The object is this page's source; it is built, shipped, taken apart and signed. */
const cues: Cue[] = [
  {
    scene: "hero",
    at: 0,
    form: "source",
    x: 0.2,
    y: 0.02,
    scale: 1.12,
    rx: 0.16,
    ry: -0.62,
    rz: 0.05,
    frame: 0.5,
    narrow: { x: 0.12, y: 0.2, scale: 1.08, ry: -0.5 },
  },
  {
    scene: "hero",
    at: 0.75,
    form: "source",
    x: 0,
    y: 0,
    scale: 1.7,
    rx: 0.02,
    ry: 0.5,
    spread: 0.5,
    narrow: { scale: 1.5 },
  },
  {
    scene: "compile",
    at: 0,
    form: "tower",
    x: 0.3,
    scale: 1.05,
    ry: 1.2,
    rx: 0.14,
    light: 0.55,
    narrow: { x: 0.1, y: 0.1, scale: 1.2, light: 0.24 },
  },
  {
    scene: "compile",
    at: 1,
    form: "tower",
    x: 0.29,
    scale: 1.3,
    ry: 3.4,
    rx: 0.3,
    light: 0.75,
    narrow: { x: -0.1, y: 0.1, scale: 1.2, light: 0.24 },
  },
  {
    scene: "work",
    at: 0,
    form: "tower",
    x: 0.12,
    y: 0.02,
    scale: 1.05,
    ry: 4.2,
    rx: 0.28,
    light: 0.72,
    narrow: { x: 0, y: 0.1, scale: 0.95, light: 0.6 },
  },
  {
    scene: "work",
    at: 1,
    form: "tower",
    x: -0.12,
    y: 0.02,
    scale: 1.05,
    ry: 10.4,
    rx: 0.42,
    light: 0.72,
    narrow: { x: 0, y: 0.1, scale: 0.95, light: 0.6 },
  },
  {
    scene: "about",
    at: -0.28,
    form: "tunnel",
    x: 0.4,
    scale: 1.7,
    ry: 10.9,
    light: 0.3,
    narrow: { x: 0.1, light: 0.2, scale: 1.5 },
  },
  {
    scene: "about",
    at: 1,
    form: "tunnel",
    x: 0.42,
    scale: 2.1,
    ry: 11.6,
    rz: 0.9,
    light: 0.26,
    narrow: { x: 0.1, light: 0.2, scale: 1.7 },
  },
  {
    scene: "skills",
    at: 0.1,
    form: "graph",
    x: 0.27,
    scale: 1.15,
    ry: 12.2,
    rx: 0.2,
    light: 0.8,
    narrow: { x: 0.1, light: 0.24 },
  },
  {
    scene: "skills",
    at: 1,
    form: "graph",
    x: 0.3,
    scale: 1.25,
    ry: 14.6,
    rx: -0.2,
    light: 0.7,
    narrow: { x: 0.1, light: 0.24 },
  },
  {
    scene: "ending",
    at: 0.3,
    form: "monogram",
    x: 0,
    y: 0.13,
    scale: 0.95,
    ry: 12.566 + 0.38,
    rx: 0.1,
    frame: 0.8,
    narrow: { y: 0.2, scale: 0.95 },
  },
  {
    scene: "ending",
    at: 1.4,
    form: "monogram",
    x: 0,
    y: 0.15,
    scale: 0.95,
    ry: 12.566 - 0.22,
    rx: 0.04,
    frame: 0.8,
    narrow: { y: 0.22, scale: 0.95 },
  },
];

export default async function HomePage({ locale }: ThemePageProps) {
  const [projects, industries, { home: show, pages }, t] = await Promise.all([
    getProjects(locale),
    getIndustryNames(locale),
    getPageSwitches(locale),
    getTranslations({ locale, namespace: "ContactCta" }),
  ]);
  const selected = selectHomeWork(projects);
  const showWork = show.selectedWork && pages.portfolio && selected.length > 0;

  // Sections can be hidden under "Səhifələr" in the admin panel.
  return (
    <>
      <Choreography cues={cues} />
      <Hero hasWork={showWork} />
      <Compile />
      {showWork && <Work projects={selected} industries={industries} total={projects.length} />}
      {show.about && <About showExperience={show.experience} hasAboutPage={pages.about} />}
      {show.skills && <Skills />}
      {show.contact && <Ending title={t("accent")} />}
    </>
  );
}
