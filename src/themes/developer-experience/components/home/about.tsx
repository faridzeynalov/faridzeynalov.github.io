"use client";

import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef } from "react";
import { useProfile } from "@/data/profile";
import { Link } from "@/i18n/navigation";
import { gsap, MOTION } from "@/lib/gsap";
import { StepText } from "@/themes/developer-experience/components/step-text";
import { countUp } from "@/themes/developer-experience/lib/motion";

const year = (date: string) => date.match(/\d{4}/)?.[0] ?? date;

/** Who: a statement stepped through line by line, two measured numbers, and the record. */
export function About({
  showExperience,
  hasAboutPage,
}: {
  showExperience: boolean;
  hasAboutPage: boolean;
}) {
  const t = useTranslations("Home");
  const profile = useProfile();
  const section = useRef<HTMLElement>(null);
  const statement = useMemo(() => [t("aboutStatement")], [t]);

  useEffect(() => {
    const media = gsap.matchMedia(section);
    media.add(MOTION, () => {
      for (const figure of gsap.utils.toArray<HTMLElement>(".dx-measure")) {
        gsap
          .timeline({
            scrollTrigger: { trigger: figure, start: "top 88%", end: "top 38%", scrub: true },
          })
          .from(figure.querySelector("i"), { scaleX: 0, ease: "none", duration: 1 }, 0)
          .add(countUp(figure.querySelector<HTMLElement>("[data-number]")!, 1), 0);
      }
      for (const row of gsap.utils.toArray<HTMLElement>(".dx-record li")) {
        gsap.from(row.children, {
          clipPath: "inset(0 100% 0 0)",
          duration: 0.7,
          ease: "steps(18)",
          stagger: 0.12,
          scrollTrigger: { trigger: row, start: "top 88%" },
        });
      }
    });
    return () => media.revert();
  }, []);

  return (
    <section
      ref={section}
      id="about"
      data-scene="about"
      className="dx-about"
      aria-labelledby="dx-about-title"
    >
      <h2 id="dx-about-title">{t("aboutTitle")}</h2>
      <StepText paragraphs={statement} className="dx-about-say" />
      <div className="dx-measures">
        {[
          { value: profile.sitesShipped, label: t("sites") },
          { value: profile.yearsOfExperience, label: t("years") },
        ].map(({ value, label }) => (
          <figure key={label} className="dx-measure">
            <p>
              <span className="sr-only">{value}</span>
              <span aria-hidden data-number>
                {value}
              </span>
            </p>
            <i aria-hidden />
            <figcaption>{label}</figcaption>
          </figure>
        ))}
      </div>
      <ol className="dx-record">
        {showExperience &&
          profile.experience.map((job) => (
            <li key={`${job.company}${job.start}`}>
              <span>
                {year(job.start)} – {year(job.end)}
              </span>
              <h3>
                {job.companyUrl ? (
                  <a href={job.companyUrl} target="_blank" rel="noreferrer">
                    {job.company}
                  </a>
                ) : (
                  job.company
                )}
              </h3>
              <p>{job.role}</p>
            </li>
          ))}
        {profile.education.slice(0, 1).map((entry) => (
          <li key={entry.degree}>
            <span>
              {year(entry.start)} – {year(entry.end)}
            </span>
            <h3>{entry.institution}</h3>
            <p>
              {entry.degree}, {entry.field.split(" — ")[0]}
            </p>
          </li>
        ))}
      </ol>
      {hasAboutPage && (
        <Link href="/about" className="dx-go">
          {t("moreAbout")}
        </Link>
      )}
    </section>
  );
}
