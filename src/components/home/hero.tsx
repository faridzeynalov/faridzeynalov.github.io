"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { Chars } from "@/components/motion/chars";
import { Magnetic } from "@/components/motion/magnetic";
import { useProfile } from "@/data/profile";
import { gsap, MOTION } from "@/lib/gsap";

/**
 * The name, set as large as the window allows, with the sculpture standing between its two halves:
 * the first name is a layer behind the canvas, the surname a layer in front of it.
 */
export function Hero({ hasWork }: { hasWork: boolean }) {
  const t = useTranslations("Home");
  const profile = useProfile();
  const [first, ...rest] = profile.name.split(" ");
  const last = rest.join(" ");
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const media = gsap.matchMedia(section);
    media.add(MOTION, () => {
      const timeline = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
        },
      });
      // The two halves part, their letters drawing apart as they go.
      timeline
        .to(".hero-first", { xPercent: -46, duration: 0.55, ease: "power1.in" }, 0)
        .to(
          ".hero-first .char",
          { x: (i: number) => `${(i - 4) * 0.09}em`, duration: 0.55, ease: "power1.in" },
          0,
        )
        .to(".hero-first", { opacity: 0, duration: 0.18 }, 0.36)
        .to(".hero-last", { xPercent: 34, duration: 0.55, ease: "power1.in" }, 0.02)
        .to(
          ".hero-last .char",
          { x: (i: number) => `${i * 0.09}em`, duration: 0.55, ease: "power1.in" },
          0.02,
        )
        .to(".hero-last", { opacity: 0, duration: 0.18 }, 0.38)
        .to(".hero-details", { yPercent: -60, opacity: 0, duration: 0.2 }, 0.04)
        .to(".hero-call", { scale: 0.7, opacity: 0, duration: 0.18 }, 0.06)
        // Then the statement comes up word by word.
        .fromTo(
          ".hero-statement .word > span",
          { y: 0, yPercent: 135, rotate: 4 },
          { y: 0, yPercent: 0, rotate: 0, duration: 0.16, stagger: 0.011, ease: "power3.out" },
          0.42,
        )
        .to(
          ".hero-statement",
          { yPercent: -18, opacity: 0, duration: 0.12, ease: "power1.in" },
          0.88,
        );
    });
    return () => media.revert();
  }, []);

  return (
    <section ref={section} data-scene="hero" className="scene hero" aria-labelledby="hero-title">
      <div className="layer layer-back" aria-hidden>
        <span className="hero-first display">
          <Chars text={first} />
        </span>
      </div>
      <div className="layer layer-front">
        <h1 id="hero-title" className="hero-last display">
          <span className="sr-only">{profile.name}</span>
          <Chars text={last} />
        </h1>
        <div className="hero-details">
          <p className="hero-role">
            {t("roleFrontend")}
            <br />
            {t("roleCreative")}
          </p>
          <p className="hero-intro">{t("intro")}</p>
        </div>
        {hasWork && (
          <div className="hero-call">
            <Magnetic strength={0.28}>
              <a href="#work" className="ring-link">
                <svg viewBox="0 0 100 100" aria-hidden>
                  <circle cx="50" cy="50" r="49.5" pathLength="1" />
                </svg>
                <span>{t("viewWork")}</span>
                <span className="ring-arrow" aria-hidden />
              </a>
            </Magnetic>
          </div>
        )}
        <p className="hero-statement display">
          {t("statement", { years: profile.yearsOfExperience, sites: profile.sitesShipped })
            .split(" ")
            .map((word, index) => (
              <span key={index}>
                <span className="word">
                  <span>{word}</span>
                </span>{" "}
              </span>
            ))}
        </p>
      </div>
    </section>
  );
}
