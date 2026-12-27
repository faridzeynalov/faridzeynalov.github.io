import { About } from "@/themes/luxury-editorial/components/home/about";
import { Contact } from "@/themes/luxury-editorial/components/home/contact";
import { Hero } from "@/themes/luxury-editorial/components/home/hero";
import { HomeStage } from "@/themes/luxury-editorial/components/home/home-stage";
import { Skills } from "@/themes/luxury-editorial/components/home/skills";
import { Work } from "@/themes/luxury-editorial/components/home/work";
import { selectHomeWork } from "@/data/home-work";
import { getIndustryNames, getPageSwitches, getProjects } from "@/lib/cms";
import type { ThemePageProps } from "@/themes/types";

/** Type and one real-time sculpture. No photographs or screenshots here. */
export default async function HomePage({ locale }: ThemePageProps) {
  const [projects, industries, { home: show, pages }] = await Promise.all([
    getProjects(locale),
    getIndustryNames(locale),
    getPageSwitches(locale),
  ]);
  const selected = selectHomeWork(projects);
  const showWork = show.selectedWork && pages.portfolio && selected.length > 0;

  // Sections can be hidden under "Səhifələr" in the admin panel.
  return (
    <HomeStage>
      <Hero hasWork={showWork} />
      {showWork && <Work projects={selected} industries={industries} total={projects.length} />}
      {show.about && <About showExperience={show.experience} hasAboutPage={pages.about} />}
      {show.skills && <Skills />}
      {show.contact && <Contact />}
    </HomeStage>
  );
}
