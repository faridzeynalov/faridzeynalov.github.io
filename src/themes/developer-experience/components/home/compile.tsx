"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { useProfile } from "@/data/profile";
import { gsap, MOTION } from "@/lib/gsap";
import { Code } from "@/themes/developer-experience/components/code";

/**
 * One sentence, twice: as the component that renders it and as what it renders. A line crosses
 * the window with the scroll, and the code to its left has become the page.
 */
export function Compile() {
  const t = useTranslations("Home");
  const td = useTranslations("Dx");
  const profile = useProfile();
  const section = useRef<HTMLElement>(null);
  const years = Number.parseInt(profile.yearsOfExperience, 10) || 0;
  const sites = Number.parseInt(profile.sitesShipped, 10) || 0;
  const source = [
    "return (",
    "  <Career",
    `    years={${years}}`,
    `    shipped={${sites}}`,
    '    with={["React", "Next.js",',
    '      "TypeScript"]}',
    "  >",
    "    {designs.map(toWebsite)}",
    "  </Career>",
    ");",
  ];

  useEffect(() => {
    const media = gsap.matchMedia(section);
    media.add(MOTION, () => {
      const stage = section.current!.querySelector<HTMLElement>(".dx-compile-stage")!;
      const percent = stage.querySelector<HTMLElement>("[data-percent]")!;
      const state = { line: 0 };
      gsap
        .timeline({
          scrollTrigger: {
            trigger: section.current,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
          },
        })
        .to(state, {
          line: 100,
          duration: 0.72,
          ease: "sine.inOut",
          onUpdate: () => {
            stage.style.setProperty("--line", `${state.line}%`);
            percent.textContent = `${Math.round(state.line)}%`;
          },
        })
        .to({}, { duration: 0.28 });
      // Before it is pinned, the code writes itself line by line.
      gsap.from(".dx-compile-source .dx-line", {
        clipPath: "inset(0 100% 0 0)",
        ease: "none",
        stagger: 0.12,
        scrollTrigger: { trigger: section.current, start: "top 78%", end: "top 5%", scrub: true },
      });
    });
    return () => media.revert();
  }, []);

  return (
    <section ref={section} data-scene="compile" className="dx-compile">
      <div className="dx-compile-stage">
        <pre className="dx-compile-source" aria-hidden>
          <Code lines={source} />
        </pre>
        <p className="dx-compile-output">
          {t("statement", { years: profile.yearsOfExperience, sites: profile.sitesShipped })}
        </p>
        <div className="dx-compile-line" aria-hidden>
          <span>
            {td("render")} <b data-percent>0%</b>
          </span>
        </div>
      </div>
    </section>
  );
}
