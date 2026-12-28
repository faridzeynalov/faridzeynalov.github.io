import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/themes/luxury-editorial/components/layout/page-header";
import { PortfolioExplorer } from "@/themes/luxury-editorial/components/projects/portfolio-explorer";
import { ContactCta } from "@/themes/luxury-editorial/components/sections/contact-cta";
import { getIndustryNames, getProjects } from "@/lib/cms";
import { getIndustryFilters } from "@/lib/industries";
import type { ThemePageProps } from "@/themes/types";

export default async function PortfolioPage({ locale }: ThemePageProps) {
  const t = await getTranslations("Portfolio");
  const tCta = await getTranslations("ContactCta");
  const projects = await getProjects(locale);
  const industryLabels = await getIndustryNames(locale);
  const stats = [
    { value: projects.length, label: t("statProjects") },
    {
      value: getIndustryFilters(projects, industryLabels, locale).length,
      label: t("statIndustries"),
    },
    {
      value: projects.filter((project) => project.stack.some((item) => item.startsWith("Next.js")))
        .length,
      label: t("statNext"),
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow={t("eyebrow")}
        title={t("title")}
        accent={t("accent")}
        description={t("description")}
      >
        <dl className="mt-10 flex gap-10">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse gap-1">
              <dt className="text-xs text-fg-subtle">{stat.label}</dt>
              <dd className="text-3xl font-semibold tracking-tight tabular-nums">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </PageHeader>

      <section aria-label={t("projectsLabel")} className="pb-8">
        <div className="container-page">
          <PortfolioExplorer projects={projects} industryLabels={industryLabels} />
        </div>
      </section>

      <ContactCta
        title={
          <>
            {tCta("portfolioTitle")}{" "}
            <span className="accent-text font-serif font-normal tracking-normal text-fg-muted italic">
              {tCta("portfolioAccent")}
            </span>
          </>
        }
      />
    </>
  );
}
