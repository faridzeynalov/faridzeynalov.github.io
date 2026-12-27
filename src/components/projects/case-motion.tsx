"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { DRAPE, gsap, MOTION } from "@/lib/gsap";

/** A project page's scroll motion: marked elements only, everything readable without it. */
export function CaseMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const media = gsap.matchMedia(root);
    media.add(MOTION, () => {
      // The cover opens from an inset plate to the full width of the window.
      for (const plate of gsap.utils.toArray<HTMLElement>("[data-open-up]")) {
        gsap.fromTo(
          plate,
          { clipPath: "inset(0% 12% 14% 12%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "none",
            scrollTrigger: { trigger: plate, start: "top 92%", end: "top 12%", scrub: true },
          },
        );
        gsap.fromTo(
          plate.firstElementChild,
          { scale: 1.14 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: { trigger: plate, start: "top 92%", end: "bottom 40%", scrub: true },
          },
        );
      }
      for (const element of gsap.utils.toArray<HTMLElement>("[data-lift]")) {
        gsap.fromTo(
          element,
          { y: 90 },
          {
            y: -30,
            ease: "none",
            scrollTrigger: {
              trigger: element,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      }
      for (const line of gsap.utils.toArray<HTMLElement>("[data-draw]")) {
        gsap.from(line, {
          scaleX: 0,
          transformOrigin: "left",
          duration: 1.5,
          ease: DRAPE,
          scrollTrigger: { trigger: line, start: "top 90%" },
        });
      }
    });
    return () => media.revert();
  }, []);

  return <article ref={root}>{children}</article>;
}
