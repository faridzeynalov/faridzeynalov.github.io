import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { getIndustryNames, getPageSwitches, getProjects } from "@/lib/cms";
import { routing, type Locale } from "@/i18n/routing";
import { localizedAlternates, localizedPath } from "@/lib/i18n-metadata";
import { withoutBasePath } from "@/lib/site";
import { ThemedPage } from "@/themes/themed-page";

// Every project is generated at build time; one added in the admin later renders on its first
// visit (an unknown slug is a 404).
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getProjects(routing.defaultLocale)).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/portfolio/[slug]">): Promise<Metadata> {
  const { slug, locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  const project = (await getProjects(locale)).find((item) => item.slug === slug);
  if (!project) return {};

  const t = await getTranslations({ locale, namespace: "Metadata" });
  const tp = await getTranslations({ locale, namespace: "Project" });
  const tCard = await getTranslations({ locale, namespace: "ProjectCard" });
  const title = t("projectTitle", {
    name: project.name,
    industry: (await getIndustryNames(locale))[project.industry],
  });
  return {
    title,
    description: project.summary,
    alternates: localizedAlternates(locale, `/portfolio/${project.slug}`),
    openGraph: {
      title,
      description: project.summary,
      url: localizedPath(locale, `/portfolio/${project.slug}`),
      images: project.images
        ? [
            {
              url: withoutBasePath(project.images.cover.src),
              width: project.images.cover.width,
              height: project.images.cover.height,
              alt: tCard("homepageOf", { domain: project.domain }),
            },
          ]
        : [{ url: "/og.png", width: 1200, height: 630, alt: tp("preview") }],
    },
  };
}

export default async function ProjectPage({ params }: PageProps<"/[locale]/portfolio/[slug]">) {
  const { slug, locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  // Switched off under "Səhifələr" in the admin panel.
  if (!(await getPageSwitches(locale)).pages.portfolio) notFound();
  if (!(await getProjects(locale)).some((project) => project.slug === slug)) notFound();
  return <ThemedPage page="Project" locale={locale} slug={slug} />;
}
