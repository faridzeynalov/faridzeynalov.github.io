import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { About } from "@/components/home/about";
import { Contact } from "@/components/home/contact";
import { Hero } from "@/components/home/hero";
import { HomeStage } from "@/components/home/home-stage";
import { Skills } from "@/components/home/skills";
import { Work } from "@/components/home/work";
import { selectHomeWork } from "@/data/home-work";
import type { Locale } from "@/i18n/routing";
import { getIndustryNames, getPageSwitches, getProjects } from "@/lib/cms";
import { localizedAlternates } from "@/lib/i18n-metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  return { alternates: localizedAlternates(locale, "/") };
}

/** Type and one real-time sculpture. No photographs or screenshots here: those are on /portfolio/…. */
export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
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
