import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Chars } from "@/components/motion/chars";
import { Magnetic } from "@/components/motion/magnetic";
import { CaseMotion } from "@/components/projects/case-motion";
import { BrowserFrame, PhoneFrame } from "@/components/projects/device-frames";
import { ProjectPager } from "@/components/projects/project-pager";
import { UnavailablePreview } from "@/components/projects/unavailable-preview";
import { getIndustryNames, getPageSwitches, getProjects, getSiteProfile } from "@/lib/cms";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { localizedAlternates, localizedPath } from "@/lib/i18n-metadata";
import { adjacentIn } from "@/lib/projects";
import { withoutBasePath } from "@/lib/site";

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
  const projects = await getProjects(locale);
  const project = projects.find((item) => item.slug === slug);
  if (!project) notFound();

  const t = await getTranslations("Project");
  const tc = await getTranslations("Common");
  const tLang = await getTranslations("LanguageNames");
  const adjacent = adjacentIn(projects, project.slug);
  const job = (await getSiteProfile(locale)).experience[0];
  const industry = (await getIndustryNames(locale))[project.industry];

  const meta = [
    { label: t("role"), value: t("roleValue", { role: job.role, company: job.company }) },
    { label: t("industry"), value: industry },
    ...(project.group ? [{ label: t("group"), value: project.group }] : []),
    ...(project.languages.length
      ? [
          {
            label: t("siteLanguages"),
            value: project.languages.map((code) => tLang(code)).join(", "),
          },
        ]
      : []),
  ];

  return (
    <CaseMotion>
      <header className="case-head">
        <Link href="/portfolio" className="text-link">
          {t("allProjects")}
        </Link>
        <h1>
          <span className="sr-only">{project.name}</span>
          <Chars text={project.name} />
        </h1>
        <div className="case-lead">
          <p>{project.overview}</p>
          <Magnetic>
            <a href={project.url} target="_blank" rel="noreferrer" className="ring-link">
              <svg viewBox="0 0 100 100" aria-hidden>
                <circle cx="50" cy="50" r="49.5" />
              </svg>
              <span>{t("visitSite")}</span>
              <span className="ring-arrow" aria-hidden />
              <span className="sr-only">
                {project.domain} {tc("opensNewTab")}
              </span>
            </a>
          </Magnetic>
        </div>
      </header>

      <section aria-label={t("preview")}>
        {project.images ? (
          <>
            <div className="case-cover" data-open-up>
              <Image
                src={project.images.cover}
                alt={t("desktopAlt", { domain: project.domain })}
                sizes="100vw"
                priority
                placeholder="blur"
              />
            </div>
            <p className="case-note">{t("screenshotsNote")}</p>
          </>
        ) : (
          <div className="container-page">
            <UnavailablePreview project={project} />
          </div>
        )}
      </section>

      <section aria-label={t("details")}>
        <dl className="case-facts">
          {meta.map((item) => (
            <div key={item.label}>
              <dt>{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
          {project.stack.length > 0 && (
            <div>
              <dt>{t("stack")}</dt>
              <dd>
                {project.stack.join(", ")}
                <small>{t("stackNote")}</small>
              </dd>
            </div>
          )}
        </dl>
      </section>

      <section className="case-body" aria-label={t("onLiveSite")}>
        {project.images && (
          <PhoneFrame className="case-phone">
            <Image
              src={project.images.mobile}
              alt={t("mobileAlt", { domain: project.domain })}
              sizes="336px"
              placeholder="blur"
              className="h-auto w-full"
            />
          </PhoneFrame>
        )}
        <div className="space-y-16">
          {project.unavailableReason && <p className="case-aside">{project.unavailableReason}</p>}
          {project.contribution && (
            <div>
              <h2>{t("myRole")}</h2>
              <p className="case-aside mt-6 text-lg">{project.contribution}</p>
            </div>
          )}
          {project.liveFeatures.length > 0 && (
            <div>
              <h2>{t("onLiveSite")}</h2>
              <ul className="mt-10">
                {project.liveFeatures.map((feature) => (
                  <li key={feature}>
                    <i data-draw aria-hidden />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {project.note && <p className="case-aside">{project.note}</p>}
        </div>
      </section>

      {project.images?.section && (
        <section className="case-window" aria-label={t("furtherDown")}>
          <div data-lift>
            <BrowserFrame domain={project.domain}>
              <Image
                src={project.images.section}
                alt={t("sectionAlt", { domain: project.domain })}
                sizes="(min-width: 768px) 86vw, 92vw"
                placeholder="blur"
                className="h-auto w-full"
              />
            </BrowserFrame>
          </div>
        </section>
      )}

      {adjacent && <ProjectPager previous={adjacent.previous} next={adjacent.next} />}
    </CaseMotion>
  );
}
