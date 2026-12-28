import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getPageSwitches, getPrinciples, getSiteOverrides, getSiteProfile } from "@/lib/cms";
import { cvHref } from "@/lib/site-overrides";
import { Ending } from "@/themes/developer-experience/components/ending";
import { AboutMotion } from "@/themes/developer-experience/components/inner/about-motion";
import { PageTitle } from "@/themes/developer-experience/components/page-title";
import { StepText } from "@/themes/developer-experience/components/step-text";
import { TitleMotion } from "@/themes/developer-experience/components/title-motion";
import { Choreography } from "@/themes/developer-experience/world/choreography";
import type { Cue } from "@/themes/developer-experience/world/world";
import type { ThemePageProps } from "@/themes/types";

/** A loop without an end; it is unwound along the story and becomes a tower by the last job. */
const cues: Cue[] = [
  {
    scene: "title",
    at: 0,
    form: "knot",
    x: 0.22,
    y: 0.06,
    scale: 1.2,
    rx: -0.5,
    ry: 0.4,
    frame: 0.35,
    narrow: { x: 0.08, y: 0.12, scale: 1.05 },
  },
  {
    scene: "story",
    at: 0,
    form: "knot",
    x: 0.36,
    scale: 1.35,
    rx: 0.7,
    ry: 2.2,
    spread: 0.25,
    light: 0.42,
    narrow: { x: 0.2, light: 0.2 },
  },
  {
    scene: "story",
    at: 1,
    form: "knot",
    x: 0.38,
    scale: 1.5,
    rx: 1.5,
    ry: 3.6,
    spread: 0.7,
    light: 0.26,
    narrow: { x: 0.2, light: 0.2 },
  },
  {
    scene: "principles",
    at: 0,
    form: "field",
    y: -0.16,
    scale: 1.9,
    rx: 0.42,
    ry: 3.3,
    light: 0.32,
    narrow: { light: 0.18 },
  },
  {
    scene: "log",
    at: 0,
    form: "tower",
    x: 0.3,
    scale: 0.85,
    ry: 4,
    light: 0.9,
    narrow: { x: 0.32, light: 0.22 },
  },
  {
    scene: "log",
    at: 1,
    form: "tower",
    x: 0.3,
    scale: 1.2,
    ry: 7,
    rx: 0.35,
    light: 0.9,
    narrow: { x: 0.32, light: 0.22 },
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

export default async function AboutPage({ locale }: ThemePageProps) {
  const [t, th, tc, tcta, profile, principles, site, { pages }] = await Promise.all([
    getTranslations("AboutPage"),
    getTranslations("Home"),
    getTranslations("Common"),
    getTranslations("ContactCta"),
    getSiteProfile(locale),
    getPrinciples(locale),
    getSiteOverrides(locale),
    getPageSwitches(locale),
  ]);
  const stats = [
    { value: profile.yearsOfExperience, label: t("statYears") },
    { value: profile.sitesShipped, label: t("statSites") },
    { value: String(profile.industries.length), label: t("statIndustries") },
    { value: String(profile.languages.length), label: t("statLanguages") },
  ];

  return (
    <>
      <Choreography cues={cues} />
      <TitleMotion way="split" />
      <PageTitle title={t("title")} note={`${profile.role}, ${profile.location}`} />
      <section id="story" data-scene="story" aria-label={t("story")} className="dx-story">
        <StepText paragraphs={profile.about} />
      </section>
      <AboutMotion>
        <ul className="dx-stats" aria-label={t("numbers")}>
          {stats.map((stat) => (
            <li key={stat.label}>
              <b data-number>{stat.value}</b>
              <span>{stat.label}</span>
            </li>
          ))}
        </ul>
        <section
          id="principles"
          data-scene="principles"
          className="dx-principles"
          aria-labelledby="principles-title"
        >
          <h2 id="principles-title">
            {t("principlesTitle")} {t("principlesAccent")}
          </h2>
          <ul>
            {principles.map((principle) => (
              <li key={principle.title}>
                <h3>{principle.title}</h3>
                <p>{principle.text}</p>
              </li>
            ))}
          </ul>
        </section>
        <section id="journey" className="dx-journey" aria-labelledby="journey-title">
          <h2 id="journey-title">
            {t("journeyTitle")} {t("journeyAccent")}
          </h2>
          <ol className="dx-log" data-scene="log">
            <span className="dx-log-line" aria-hidden />
            {profile.experience.map((job) => (
              <li key={`${job.company}${job.start}`} data-now>
                <i className="dx-node" aria-hidden />
                <p className="dx-when">
                  {job.start} – {job.end}
                </p>
                <h3>
                  {job.companyUrl ? (
                    <a href={job.companyUrl} target="_blank" rel="noreferrer">
                      {job.company}
                    </a>
                  ) : (
                    job.company
                  )}
                </h3>
                <p>
                  {job.role}, {job.location}
                </p>
                <ul>
                  {job.highlights.map((highlight) => (
                    <li key={highlight}>{highlight}</li>
                  ))}
                </ul>
              </li>
            ))}
            {profile.education.map((entry) => (
              <li key={entry.degree}>
                <i className="dx-node" aria-hidden />
                <p className="dx-when">
                  {entry.start} – {entry.end}
                </p>
                <h3>{entry.degree}</h3>
                <p>
                  {entry.field}, {entry.institution}
                </p>
              </li>
            ))}
          </ol>
        </section>
        <section className="dx-spoken" aria-labelledby="languages-title">
          <h2 id="languages-title">{t("languagesTitle")}</h2>
          <ul className="dx-pairs">
            {profile.languages.map((language) => (
              <li key={language.name}>
                <span>{language.name}</span>
                <span>{language.level}</span>
              </li>
            ))}
            {profile.certificates.map((certificate) => (
              <li key={certificate.name}>
                <span>{certificate.name}</span>
                <span>{certificate.period}</span>
              </li>
            ))}
          </ul>
          <p className="dx-actions">
            <a href={cvHref(site)} download className="dx-go">
              {tc("downloadCv")}
            </a>
            {pages.cv && (
              <Link href="/cv" className="dx-link">
                {t("viewCv")}
              </Link>
            )}
            {pages.portfolio && (
              <Link href="/portfolio" className="dx-link">
                {th("workTitle")}
              </Link>
            )}
          </p>
        </section>
      </AboutMotion>
      <Ending title={tcta("accent")} />
    </>
  );
}
