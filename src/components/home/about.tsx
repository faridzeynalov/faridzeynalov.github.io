"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { useProfile } from "@/data/profile";
import { Link } from "@/i18n/navigation";
import { gsap, MOTION } from "@/lib/gsap";

/** "04/2022" -> "2022"; words such as "Present" stay. */
const year = (date: string) => date.match(/\d{4}/)?.[0] ?? date;

/** "25+" -> [25, "+"] */
const split = (value: string): [number, string] => {
  const number = Number.parseInt(value, 10);
  return Number.isNaN(number) ? [0, value] : [number, value.slice(String(number).length)];
};

/** Who: a statement that comes to light word by word, two numbers that cross, then the facts. */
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
  const [years, yearsAfter] = split(profile.yearsOfExperience);
  const [sites, sitesAfter] = split(profile.sitesShipped);

  useEffect(() => {
    const media = gsap.matchMedia(section);
    media.add(MOTION, () => {
      gsap
        .timeline({
          scrollTrigger: {
            trigger: ".about-say",
            start: "top 55%",
            end: "bottom bottom",
            scrub: true,
          },
        })
        .fromTo(
          ".about-statement .word",
          { opacity: 0.1 },
          { opacity: 1, stagger: 0.1, duration: 0.3, ease: "none" },
        )
        .to({}, { duration: 0.4 });
      gsap.fromTo(
        ".about-statement",
        { yPercent: 14 },
        {
          yPercent: -14,
          ease: "none",
          scrollTrigger: {
            trigger: ".about-say",
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );

      const count = (selector: string, value: number) => {
        const element = section.current!.querySelector(selector)!;
        const state = { value: 0 };
        return gsap.to(state, {
          value,
          duration: 0.42,
          ease: "power2.out",
          onUpdate: () => (element.textContent = String(Math.round(state.value))),
        });
      };
      const numbers = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: ".about-numbers",
          start: "top 70%",
          end: "bottom 30%",
          scrub: true,
        },
      });
      numbers
        .fromTo(".number-sites", { xPercent: 34 }, { xPercent: -26, duration: 1 }, 0)
        .fromTo(".number-years", { xPercent: -46 }, { xPercent: 46, duration: 1 }, 0)
        .add(count(".number-sites b", sites), 0)
        .add(count(".number-years b", years), 0)
        .fromTo(".number figcaption", { opacity: 0 }, { opacity: 1, duration: 0.12 }, 0.4)
        .to(".number", { opacity: 0, duration: 0.14 }, 0.86);

      for (const row of gsap.utils.toArray<HTMLElement>(".fact")) {
        const timeline = gsap.timeline({ scrollTrigger: { trigger: row, start: "top 82%" } });
        timeline
          .from(row.querySelectorAll(".rise > span"), {
            yPercent: 110,
            duration: 1.3,
            stagger: 0.09,
            ease: "settle",
          })
          .from(row.querySelectorAll(".fact-note"), { opacity: 0, duration: 0.9 }, 0.45);
      }
    });
    return () => media.revert();
  }, [sites, years]);

  const facts = [
    ...(showExperience
      ? profile.experience.map((job) => ({
          key: `${job.company}-${job.start}`,
          kind: t("experience"),
          when: `${year(job.start)} – ${year(job.end)}`,
          title: job.company,
          href: job.companyUrl,
          note: job.role,
        }))
      : []),
    ...profile.education.slice(0, 1).map((entry) => ({
      key: entry.degree,
      kind: t("education"),
      when: `${year(entry.start)} – ${year(entry.end)}`,
      title: entry.institution,
      href: undefined,
      note: `${entry.degree}, ${entry.field.split(" — ")[0]}`,
    })),
  ];

  return (
    <section
      ref={section}
      id="about"
      data-scene="about"
      className="about"
      aria-labelledby="about-title"
    >
      <div className="about-say">
        <div className="about-pin">
          <h2 id="about-title" className="scene-name">
            {t("aboutTitle")}
          </h2>
          <p className="about-statement display">
            {t("aboutStatement")
              .split(" ")
              .map((word, index) => (
                <span key={index}>
                  <span className="word">{word}</span>{" "}
                </span>
              ))}
          </p>
        </div>
      </div>

      <div className="about-numbers scene">
        <div className="layer layer-back">
          <figure className="number number-sites">
            <p className="display">
              <span className="sr-only">{profile.sitesShipped}</span>
              <span aria-hidden>
                <b>{sites}</b>
                {sitesAfter}
              </span>
            </p>
            <figcaption>{t("sites")}</figcaption>
          </figure>
        </div>
        <div className="layer layer-front">
          <figure className="number number-years">
            <p className="display">
              <span className="sr-only">{profile.yearsOfExperience}</span>
              <span aria-hidden>
                <b>{years}</b>
                {yearsAfter}
              </span>
            </p>
            <figcaption>{t("years")}</figcaption>
          </figure>
        </div>
      </div>

      <div className="about-facts">
        {facts.map((fact) => (
          <div key={fact.key} className="fact">
            <i data-draw aria-hidden />
            <h3 className="fact-kind">{fact.kind}</h3>
            <p className="fact-title display">
              <span className="rise">
                <span>
                  {fact.href ? (
                    <a href={fact.href} target="_blank" rel="noreferrer">
                      {fact.title}
                    </a>
                  ) : (
                    fact.title
                  )}
                </span>
              </span>
            </p>
            <p className="fact-note">
              {fact.note} <span>{fact.when}</span>
            </p>
          </div>
        ))}
        {hasAboutPage && (
          <Link href="/about" className="text-link">
            {t("moreAbout")}
          </Link>
        )}
      </div>
    </section>
  );
}
