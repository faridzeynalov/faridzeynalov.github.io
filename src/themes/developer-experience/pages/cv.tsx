import { getTranslations } from "next-intl/server";
import { PrintButton } from "@/components/cv/print-button";
import { Link } from "@/i18n/navigation";
import { getProjects, getSiteAi, getSiteOverrides, getSiteProfile } from "@/lib/cms";
import { cvHref } from "@/lib/site-overrides";
import { CvMotion } from "@/themes/developer-experience/components/inner/cv-motion";
import { Choreography } from "@/themes/developer-experience/world/choreography";
import type { Cue } from "@/themes/developer-experience/world/world";
import type { ThemePageProps } from "@/themes/types";

/** Kept in the margin: this page is a document. */
const cues: Cue[] = [
  {
    scene: "cv",
    at: 0,
    form: "graph",
    x: 0.33,
    y: 0.16,
    scale: 0.85,
    rx: 0.2,
    ry: 0.3,
    frame: 0.5,
    narrow: { x: 0.2, y: 0.26, scale: 0.8, light: 0.6 },
  },
  {
    scene: "cv",
    at: 0.25,
    form: "graph",
    x: 0.42,
    y: 0.1,
    scale: 1.2,
    ry: 2,
    light: 0.12,
  },
  { scene: "cv", at: 1, form: "tower", x: 0.42, scale: 1.2, ry: 4, light: 0.12 },
];

export default async function CvPage({ locale }: ThemePageProps) {
  const [t, tc, profile, ai, projects, site] = await Promise.all([
    getTranslations("CvPage"),
    getTranslations("Common"),
    getSiteProfile(locale),
    getSiteAi(locale),
    getProjects(locale),
    getSiteOverrides(locale),
  ]);
  const contacts = [
    { label: profile.location },
    { label: profile.phone, href: `tel:${profile.phoneHref}` },
    { label: profile.email, href: `mailto:${profile.email}` },
    ...profile.social
      .filter((link) => link.label === "LinkedIn")
      .map((link) => ({ label: `LinkedIn, ${link.handle}`, href: link.href })),
  ];

  return (
    <>
      <Choreography cues={cues} />
      <CvMotion>
        <article className="dx-cv" data-scene="cv" aria-labelledby="cv-name">
          <span className="dx-cv-mark" aria-hidden />
          <header>
            <h1 id="cv-name">{profile.name}</h1>
            <p>{profile.cv.title}</p>
            <ul>
              {contacts.map(({ label, href }) => (
                <li key={label}>
                  {href ? (
                    <a
                      href={href}
                      {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                    >
                      {label}
                    </a>
                  ) : (
                    label
                  )}
                </li>
              ))}
            </ul>
            <div className="dx-actions print:hidden">
              <a href={cvHref(site, { download: true })} download className="dx-go">
                {tc("downloadPdf")}
              </a>
              <PrintButton />
            </div>
          </header>
          <section>
            <h2>{t("summary")}</h2>
            <p>{profile.cv.summary}</p>
          </section>
          <section>
            <h2>{t("experience")}</h2>
            {profile.experience.map((job) => (
              <div key={`${job.company}${job.start}`} className="dx-cv-entry">
                <h3>
                  {job.role},{" "}
                  {job.companyUrl ? (
                    <a href={job.companyUrl} target="_blank" rel="noreferrer">
                      {job.company}
                    </a>
                  ) : (
                    job.company
                  )}
                </h3>
                <p className="dx-when">
                  {job.start} – {job.end}, {job.location}
                </p>
                <ul>
                  {job.highlights.map((highlight) => (
                    <li key={highlight}>{highlight}</li>
                  ))}
                </ul>
                <h4>{t("projects")}</h4>
                <ul className="dx-domains" aria-label={t("projects")}>
                  {projects.map((project) => (
                    <li key={project.slug}>
                      <Link href={`/portfolio/${project.slug}`}>{project.domain}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
          <section>
            <h2>{t("education")}</h2>
            {profile.education.map((entry) => (
              <div key={entry.degree} className="dx-cv-entry">
                <h3>{entry.degree}</h3>
                <p className="dx-when">
                  {entry.start} – {entry.end}
                </p>
                <p>
                  {entry.field}, {entry.institution}
                </p>
              </div>
            ))}
          </section>
          <section>
            <h2>{t("skills")}</h2>
            <dl className="dx-cv-list">
              {profile.skills.map((group) => (
                <div key={group.title}>
                  <dt>{group.title}</dt>
                  <dd>{group.items.join(", ")}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section>
            <h2>{t("ai")}</h2>
            <p>{[...ai.skills, ...ai.tools].join(", ")}</p>
          </section>
          <section>
            <h2>{t("languages")}</h2>
            <dl className="dx-cv-list">
              {profile.languages.map((language) => (
                <div key={language.name}>
                  <dt>{language.name}</dt>
                  <dd>{language.level}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section>
            <h2>{t("certificates")}</h2>
            <dl className="dx-cv-list">
              {profile.certificates.map((certificate) => (
                <div key={certificate.name}>
                  <dt>{certificate.name}</dt>
                  <dd>{certificate.period}</dd>
                </div>
              ))}
            </dl>
          </section>
          <p className="dx-cv-more print:hidden">
            {t("visual")}{" "}
            <Link href="/portfolio" className="dx-link">
              {t("browse")}
            </Link>
          </p>
        </article>
      </CvMotion>
    </>
  );
}
