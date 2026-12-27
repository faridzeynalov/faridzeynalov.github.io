import type { Project } from "@/types/project";

/**
 * The home page's selected projects: which ones, in which order, and the name each is set in at
 * display size (the project pages keep the full name). `domain` finds the project, because one
 * added in the admin can have any slug.
 */
const selection = [
  { domain: "panorama.az", title: "Panorama by ELIE SAAB" },
  { domain: "garabaghotel.az", title: "Garabagh Resort & SPA" },
  { domain: "24k.az", title: "24K" },
  { domain: "tabia.az", title: "TABIA Group" },
  { domain: "yashamal.az", title: "YAŞAMAL Residence" },
  { domain: "skybreeze.az", title: "Sky Breeze" },
  { domain: "merkeziklinika.az", title: "Mərkəzi Klinika" },
  { domain: "corp.pashaproperty.az", title: "PASHA Property" },
  { domain: "quk.edu.az", title: "Qarabağ University Clinic" },
  { domain: "albarakaaz.com", title: "Albaraka" },
] as const;

const bare = (domain: string) =>
  domain
    .trim()
    .toLowerCase()
    .replace(/^www\./, "");

export interface SelectedProject {
  slug: string;
  title: string;
  domain: string;
  industry: Project["industry"];
  stack: string[];
}

/** The selection, without any project that isn't on the site (or is switched off in the admin). */
export function selectHomeWork(projects: Project[]): SelectedProject[] {
  return selection.flatMap(({ domain, title }) => {
    const project = projects.find((item) => bare(item.domain) === domain);
    return project
      ? [
          {
            slug: project.slug,
            title,
            domain: project.domain,
            industry: project.industry,
            stack: project.stack,
          },
        ]
      : [];
  });
}
