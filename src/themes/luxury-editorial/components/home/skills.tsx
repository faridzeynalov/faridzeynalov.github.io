"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Chars } from "@/components/motion/chars";
import { useProfile } from "@/data/profile";
import { gsap, MOTION, ScrollTrigger } from "@/lib/gsap";

/** Two to a line. The second and fourth lines run behind the sculpture, the others before it. */
const LINES = [
  ["react", "next"],
  ["typescript", "javascript"],
  ["rest", "responsive"],
  ["performance", "seo"],
] as const;
type Skill = (typeof LINES)[number][number];

const ALL: Skill[] = LINES.flat();

const FAMILIAR = /react$|next\.js|typescript|javascript|rest api|responsive|performance|^seo$/i;

/**
 * The tools as four lines of type sliding past each other. Scrolling attends to each in turn, and
 * the pointer to any of them; the one attended to is set in italics and says what it is for.
 */
export function Skills() {
  const t = useTranslations("Home");
  const profile = useProfile();
  const section = useRef<HTMLElement>(null);
  const [inTurn, setInTurn] = useState<Skill>(ALL[0]);
  const [pointed, setPointed] = useState<Skill | null>(null);
  const active = pointed ?? inTurn;
  const others = profile.skills
    .flatMap((group) => group.items)
    .filter((item) => !FAMILIAR.test(item));

  useEffect(() => {
    const media = gsap.matchMedia(section);
    media.add(MOTION, () => {
      const timeline = gsap.timeline({
        defaults: { ease: "none", duration: 1 },
        scrollTrigger: {
          trigger: section.current,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });
      ScrollTrigger.create({
        trigger: section.current,
        start: "top 20%",
        end: "bottom 80%",
        onUpdate: ({ progress }) =>
          setInTurn(ALL[Math.min(ALL.length - 1, Math.floor(progress * ALL.length))]),
      });
      gsap.utils.toArray<HTMLElement>(".skill-line").forEach((line) => {
        const index = Number(line.dataset.line);
        const run = () =>
          Math.max(0, line.scrollWidth - window.innerWidth) + window.innerWidth * 0.34;
        const left = index % 2 === 0;
        timeline.fromTo(
          line,
          { x: () => (left ? window.innerWidth * 0.3 : -run()) },
          { x: () => (left ? -run() : window.innerWidth * 0.3), immediateRender: true },
          0,
        );
      });
      timeline.scrollTrigger!.vars.invalidateOnRefresh = true;
    });
    return () => media.revert();
  }, []);

  const line = (index: number) => (
    <p className="skill-line display" data-line={index} key={index}>
      {LINES[index].map((skill) => (
        <span
          key={skill}
          className="skill"
          data-active={active === skill || undefined}
          onPointerEnter={() => setPointed(skill)}
          onPointerLeave={() => setPointed(null)}
        >
          <span className="swap">
            <span className="sr-only">{t(`skills.${skill}.name`)}</span>
            <Chars text={t(`skills.${skill}.name`)} />
            <Chars text={t(`skills.${skill}.name`)} className="swap-italic" />
          </span>
          <small>{t(`skills.${skill}.note`)}</small>
        </span>
      ))}
    </p>
  );

  return (
    <section
      ref={section}
      id="skills"
      data-scene="skills"
      className="scene skills"
      aria-labelledby="skills-title"
    >
      <div className="layer layer-back skill-lines">
        <h2 id="skills-title" className="scene-name">
          {t("skillsTitle")}
        </h2>
        {[1, 3].map(line)}
      </div>
      <div className="layer layer-front skill-lines">
        {[0, 2].map(line)}
        <div className="skills-foot">
          <p className="skills-note" aria-hidden>
            {ALL.map((skill) => (
              <span key={skill} data-active={active === skill || undefined}>
                {t(`skills.${skill}.note`)}
              </span>
            ))}
          </p>
          {others.length > 0 && (
            <p className="skills-also">
              {t("alsoUse")} {others.join(", ")}.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
