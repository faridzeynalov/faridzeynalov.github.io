"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap, MOTION } from "@/lib/gsap";

const COLUMNS = 12;
const ROWS = 7;

/** The tiles that uncover the first screenshot. */
export function Tiles() {
  return (
    <div className="dx-tiles" aria-hidden>
      {Array.from({ length: COLUMNS * ROWS }, (_, i) => (
        <i key={i} />
      ))}
    </div>
  );
}

/** A project page's scroll motion: marked elements only, everything readable without it. */
export function CaseMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const media = gsap.matchMedia(root);
    media.add(MOTION, () => {
      // The browser window stands up out of the floor, its page appearing tile by tile, and grows
      // until it is the window the visitor is looking through.
      if (root.current!.querySelector(".dx-cover")) {
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: ".dx-cover",
              start: "top 85%",
              end: "bottom bottom",
              scrub: true,
            },
          })
          .fromTo(
            ".dx-cover .dx-browser",
            { rotateX: 52, scale: 0.62, yPercent: 16 },
            { rotateX: 0, scale: 0.86, yPercent: 0, duration: 0.55, ease: "power1.out" },
            0,
          )
          .to(
            ".dx-tiles i",
            {
              opacity: 0,
              scale: 0.4,
              duration: 0.14,
              stagger: { grid: [ROWS, COLUMNS], from: "random", amount: 0.34 },
            },
            0.14,
          )
          .to(".dx-cover .dx-browser", { scale: 1, duration: 0.35, ease: "power1.inOut" }, 0.6)
          .to({}, { duration: 0.05 });
      }
      // Details compile one property at a time.
      gsap.from(".dx-facts > div", {
        clipPath: "inset(0 100% 0 0)",
        ease: "none",
        stagger: 0.3,
        scrollTrigger: { trigger: ".dx-facts", start: "top 85%", end: "bottom 60%", scrub: true },
      });
      gsap.fromTo(
        ".dx-phone",
        { yPercent: 14, rotate: -3 },
        {
          yPercent: -14,
          rotate: 2,
          ease: "none",
          scrollTrigger: {
            trigger: ".dx-live",
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );
      for (const item of gsap.utils.toArray<HTMLElement>(".dx-checks li")) {
        gsap.from(item, {
          "--check": 0,
          duration: 0.7,
          ease: "expo.out",
          scrollTrigger: { trigger: item, start: "top 78%" },
        } as gsap.TweenVars);
      }
      if (root.current!.querySelector(".dx-further")) {
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: ".dx-further",
              start: "top 95%",
              end: "bottom 60%",
              scrub: true,
            },
          })
          .fromTo(
            ".dx-further .dx-browser",
            { clipPath: "inset(0 50% 0 50%)" },
            { clipPath: "inset(0 0% 0 0%)", duration: 0.7, ease: "power1.inOut" },
            0,
          )
          .fromTo(".dx-further img", { scale: 1.25, yPercent: 5 }, { scale: 1, yPercent: 0 }, 0);
      }
      gsap.from(".dx-next strong .dx-letter", {
        yPercent: 130,
        ease: "power2.out",
        stagger: 0.03,
        scrollTrigger: { trigger: ".dx-next", start: "top 80%", end: "top 25%", scrub: true },
      });
    });
    return () => media.revert();
  }, []);

  return <article ref={root}>{children}</article>;
}
