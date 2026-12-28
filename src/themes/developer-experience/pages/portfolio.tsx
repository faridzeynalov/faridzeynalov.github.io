import { getTranslations } from "next-intl/server";
import { getIndustryNames, getProjects } from "@/lib/cms";
import { Ending } from "@/themes/developer-experience/components/ending";
import { ProjectIndex } from "@/themes/developer-experience/components/inner/project-index";
import { PageTitle } from "@/themes/developer-experience/components/page-title";
import { TitleMotion } from "@/themes/developer-experience/components/title-motion";
import { Choreography } from "@/themes/developer-experience/world/choreography";
import type { Cue } from "@/themes/developer-experience/world/world";
import type { ThemePageProps } from "@/themes/types";

/** In through the frames, then beside the list, where it takes the current project's shape. */
const cues: Cue[] = [
  {
    scene: "title",
    at: 0,
    form: "tunnel",
    x: 0.14,
    y: 0.04,
    scale: 2.1,
    rx: 0.04,
    ry: 0.2,
    narrow: { x: 0, y: 0.08, scale: 1.7 },
  },
  {
    scene: "title",
    at: 0.9,
    form: "tunnel",
    x: 0.2,
    scale: 3.4,
    rz: 0.8,
    light: 0.7,
    narrow: { x: 0, scale: 2.6, light: 0.4 },
  },
  {
    scene: "index",
    at: 0,
    form: "field",
    x: 0.29,
    scale: 0.88,
    rx: 0.35,
    ry: 0.8,
    frame: 0.7,
    narrow: { x: 0.2, y: 0.24, scale: 0.7, light: 0.5, frame: 0 },
  },
  {
    scene: "index",
    at: 1,
    form: "field",
    x: 0.29,
    scale: 0.88,
    rx: 0.45,
    ry: 6.4,
    frame: 0.7,
    narrow: { x: 0.2, y: 0.24, scale: 0.7, light: 0.5, frame: 0 },
  },
  {
    scene: "ending",
    at: 0.5,
    form: "monogram",
    y: 0.14,
    scale: 0.9,
    ry: 6.283 + 0.3,
    frame: 0.8,
    narrow: { y: 0.2 },
  },
];

export default async function PortfolioPage({ locale }: ThemePageProps) {
  const [t, tcta, projects, industries] = await Promise.all([
    getTranslations("Portfolio"),
    getTranslations("ContactCta"),
    getProjects(locale),
    getIndustryNames(locale),
  ]);
  return (
    <>
      <Choreography cues={cues} />
      <TitleMotion way="stretch" />
      <PageTitle title={t("title")} note={t("description")} />
      <section aria-label={t("projectsLabel")} data-scene="index" className="dx-index-section">
        <ProjectIndex
          projects={projects.map(({ slug, name, domain, industry, stack }) => ({
            slug,
            name,
            domain,
            industry,
            stack: stack[0] ?? "",
          }))}
          industries={industries}
        />
      </section>
      <Ending title={tcta("portfolioAccent")} />
    </>
  );
}
