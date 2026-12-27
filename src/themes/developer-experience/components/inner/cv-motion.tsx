"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap, MOTION } from "@/lib/gsap";

/** The CV is for reading: each section's heading is typed as it arrives, and a mark in the margin
 *  follows the reader down the page. */
export function CvMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const media = gsap.matchMedia(root);
    media.add(MOTION, () => {
      for (const heading of gsap.utils.toArray<HTMLElement>(".dx-cv section > h2")) {
        gsap.from(heading, {
          clipPath: "inset(0 100% 0 0)",
          duration: 0.6,
          ease: "steps(12)",
          clearProps: "clipPath",
          scrollTrigger: { trigger: heading, start: "top 90%" },
        });
      }
      gsap.fromTo(
        ".dx-cv-mark",
        { top: "0%" },
        {
          top: "100%",
          ease: "none",
          scrollTrigger: { trigger: ".dx-cv", start: "top 50%", end: "bottom 50%", scrub: true },
        },
      );
    });
    return () => media.revert();
  }, []);
  return <div ref={root}>{children}</div>;
}
