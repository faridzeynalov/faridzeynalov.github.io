import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { Link } from "@/i18n/navigation";
import { getIndustryNames, getProjects, getSiteProfile } from "@/lib/cms";
import { adjacentIn } from "@/lib/projects";
import { Browser } from "@/themes/developer-experience/components/browser";
import { CaseMotion, Tiles } from "@/themes/developer-experience/components/inner/case-motion";
import { Letters } from "@/themes/developer-experience/components/letters";
import { TitleMotion } from "@/themes/developer-experience/components/title-motion";
import { longest } from "@/themes/developer-experience/lib/fit";
import { litColor } from "@/themes/developer-experience/lib/color";
import { Choreography } from "@/themes/developer-experience/world/choreography";
import type { Cue, FormId } from "@/themes/developer-experience/world/world";
import type { ProjectPageProps } from "@/themes/types";

/** The project's own shape opens the page, steps aside for the screenshots, and is handed over to
 *  the next project's at the end. */
const cuesFor = (own: FormId, next: FormId): Cue[] => [
  {
    scene: "title",
    at: 0,
    form: own,
    x: 0.24,
    y: 0.08,
    scale: 1.15,
    rx: 0.3,
    ry: 0.3,
    frame: 0.8,
    narrow: { x: 0.08, y: 0.16, scale: 1, frame: 0.4 },
  },
  {
    scene: "cover",
    at: -0.4,
    form: own,
    x: 0,
    y: 0.1,
    scale: 1.5,
    rx: 0.9,
    ry: 1.8,
    spread: 0.6,
    light: 0.6,
  },
  { scene: "cover", at: 1, form: own, scale: 2.3, ry: 3, rx: 1.2, spread: 2, light: 0.1 },
  {
    scene: "live",
    at: 0,
    form: own,
    x: -0.27,
    scale: 1.2,
    rx: 0.2,
    ry: 4.2,
    light: 0.4,
    narrow: { x: 0, light: 0.2 },
  },
  {
    scene: "live",
    at: 1,
    form: own,
    x: -0.27,
    scale: 1.3,
    rx: 0.5,
    ry: 5.6,
    light: 0.4,
    narrow: { x: 0, light: 0.2 },
  },
  {
    scene: "next",
    at: 0.6,
    form: next,
    x: 0.2,
    y: 0.1,
    scale: 1.1,
    rx: 0.3,
    ry: 6.6,
    frame: 0.8,
    narrow: { x: 0.05, y: 0.16, scale: 1 },
  },
];

export default async function ProjectPage({ locale, slug }: ProjectPageProps) {
  const projects = await getProjects(locale);
  const project = projects.find((item) => item.slug === slug);
  if (!project) notFound();

  const [t, tc, tCard, tLang, profile, industries] = await Promise.all([
    getTranslations("Project"),
    getTranslations("Common"),
    getTranslations("ProjectCard"),
    getTranslations("LanguageNames"),
    getSiteProfile(locale),
    getIndustryNames(locale),
  ]);
  const adjacent = adjacentIn(projects, project.slug);
  const job = profile.experience[0];
  const accent = litColor(project.accent);
  const { images } = project;
  const facts = [
    { label: t("role"), value: t("roleValue", { role: job.role, company: job.company }) },
    { label: t("industry"), value: industries[project.industry] },
    ...(project.group ? [{ label: t("group"), value: project.group }] : []),
    ...(project.languages.length
      ? [
          {
            label: t("siteLanguages"),
            value: project.languages.map((code) => tLang(code)).join(", "),
          },
        ]
      : []),
    ...(project.stack.length
      ? [{ label: t("stack"), value: project.stack.join(", "), note: t("stackNote") }]
      : []),
  ];

  return (
    <div className="dx-case" style={{ "--own": accent } as CSSProperties}>
      <Choreography
        cues={cuesFor(`sig:${project.slug}`, `sig:${adjacent?.next.slug ?? project.slug}`)}
        accent={accent}
      />
      <TitleMotion way="fall" />
      <CaseMotion>
        <header className="dx-title dx-case-title" data-scene="title">
          <Link href="/portfolio" className="dx-link">
            {t("allProjects")}
          </Link>
          <h1 style={longest(project.name)}>
            <span className="sr-only">{project.name}</span>
            <Letters text={project.name} />
          </h1>
          <div className="dx-title-note">
            <p>{project.overview}</p>
            <a href={project.url} target="_blank" rel="noreferrer" className="dx-go">
              {t("visit", { domain: project.domain })}
              <span className="sr-only"> {tc("opensNewTab")}</span>
            </a>
          </div>
        </header>

        {images ? (
          <section className="dx-cover" data-scene="cover" aria-label={t("preview")}>
            <div className="dx-cover-stage">
              <Browser domain={project.domain}>
                <Image
                  src={images.cover}
                  alt={t("desktopAlt", { domain: project.domain })}
                  sizes="100vw"
                  priority
                  placeholder="blur"
                />
                <Tiles />
              </Browser>
            </div>
          </section>
        ) : (
          <section className="dx-nopreview" data-scene="cover" aria-label={t("preview")}>
            <p>{project.domain}</p>
            <p>{tCard("previewUnavailable")}</p>
          </section>
        )}

        <section className="dx-details" aria-label={t("details")}>
          {images && <p className="dx-shotnote">{t("screenshotsNote")}</p>}
          <dl className="dx-facts">
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>
                  {fact.value}
                  {"note" in fact && <small>{fact.note}</small>}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="dx-live" data-scene="live" aria-label={t("onLiveSite")}>
          {images && (
            <figure className="dx-phone">
              <Image
                src={images.mobile}
                alt={t("mobileAlt", { domain: project.domain })}
                sizes="(min-width: 768px) 24rem, 70vw"
                placeholder="blur"
              />
            </figure>
          )}
          <div>
            {project.unavailableReason && <p className="dx-aside">{project.unavailableReason}</p>}
            {project.contribution && (
              <>
                <h2>{t("myRole")}</h2>
                <p className="dx-aside">{project.contribution}</p>
              </>
            )}
            {project.liveFeatures.length > 0 && (
              <>
                <h2>{t("onLiveSite")}</h2>
                <ul className="dx-checks">
                  {project.liveFeatures.map((feature) => (
                    <li key={feature}>
                      <i aria-hidden />
                      {feature}
                    </li>
                  ))}
                </ul>
              </>
            )}
            {project.note && <p className="dx-aside">{project.note}</p>}
          </div>
        </section>

        {images?.section && (
          <section className="dx-further" aria-label={t("furtherDown")}>
            <Browser domain={project.domain}>
              <Image
                src={images.section}
                alt={t("sectionAlt", { domain: project.domain })}
                sizes="(min-width: 768px) 88vw, 94vw"
                placeholder="blur"
              />
            </Browser>
          </section>
        )}

        {adjacent && (
          <nav className="dx-pager" data-scene="next" aria-label={t("moreProjects")}>
            <Link href={`/portfolio/${adjacent.next.slug}`} rel="next" className="dx-next">
              <span>{t("nextProject")}</span>
              <strong style={longest(adjacent.next.name)}>
                <span className="sr-only">{adjacent.next.name}</span>
                <Letters text={adjacent.next.name} />
              </strong>
            </Link>
            <p>
              <Link href={`/portfolio/${adjacent.previous.slug}`} rel="prev" className="dx-link">
                <span className="sr-only">{t("previousProject")}: </span>
                <span aria-hidden>← </span>
                {adjacent.previous.name}
              </Link>
              <Link href="/portfolio" className="dx-link">
                {t("allProjects")}
              </Link>
            </p>
          </nav>
        )}
      </CaseMotion>
    </div>
  );
}
