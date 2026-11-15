import { ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { WorkIndex } from "@/components/projects/work-index";
import { Accent, SectionHeading } from "@/components/sections/section-heading";
import { Link } from "@/i18n/navigation";
import { useAppLocale } from "@/i18n/use-app-locale";
import { industryLabels, useContentOverrides } from "@/lib/content-overrides";
import { featuredOf } from "@/lib/projects";
import type { Project } from "@/types/project";

/** Selected work on the home page: the featured projects as an index of names. */
export function SelectedWork({ projects }: { projects: Project[] }) {
  const t = useTranslations("SelectedWork");
  const th = useTranslations("Hero");
  const industries = industryLabels(useAppLocale(), useContentOverrides());
  const featured = featuredOf(projects);

  return (
    <section aria-labelledby="work-title" className="py-20 md:py-32">
      <div className="container-page">
        <SectionHeading
          id="work-title"
          index="01"
          eyebrow={t("eyebrow")}
          title={
            <>
              {t("title")} <Accent>{t("accent")}</Accent>
            </>
          }
          description={t("description")}
        />

        <div className="mt-14 md:mt-20">
          <WorkIndex
            viewLabel={th("view")}
            items={featured.map((project) => ({
              slug: project.slug,
              name: project.name,
              domain: project.domain,
              industry: industries[project.industry],
              thumb: project.images?.thumb,
            }))}
          />
        </div>

        <div className="mt-10 flex justify-end">
          <Link
            href="/portfolio"
            className="inline-flex items-center gap-1.5 link-line text-[15px]"
          >
            {t("allProjects", { count: projects.length })}
            <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
