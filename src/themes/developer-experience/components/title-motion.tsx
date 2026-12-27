"use client";

import { useEffect } from "react";
import { gsap, MOTION } from "@/lib/gsap";

/** How a page's title leaves as the page scrolls on; each page has its own way. */
type Way = "sink" | "split" | "stretch" | "fall";

export function TitleMotion({ way }: { way: Way }) {
  useEffect(() => {
    const media = gsap.matchMedia();
    media.add(MOTION, () => {
      const letters = gsap.utils.toArray<HTMLElement>(".dx-title .dx-letter");
      const middle = (letters.length - 1) / 2;
      const leave: Record<Way, gsap.TweenVars> = {
        sink: { yPercent: 140, stagger: { each: 0.03, from: "end" } },
        split: { xPercent: (i: number) => (i - middle) * 38, opacity: 0 },
        stretch: { scaleY: 2.4, opacity: 0, transformOrigin: "50% 100%", stagger: 0.03 },
        fall: {
          yPercent: (i: number) => 60 + ((i * 47) % 130),
          rotate: (i: number) => ((i * 29) % 50) - 25,
          opacity: 0,
          stagger: 0.02,
        },
      };
      // Told where to start: the letters may still be on their way in.
      const rest = { xPercent: 0, yPercent: 0, x: 0, y: 0, scaleY: 1, rotate: 0, opacity: 1 };
      gsap.fromTo(letters, rest, {
        ...leave[way],
        ease: "power1.in",
        scrollTrigger: { trigger: ".dx-title", start: "top top", end: "bottom 12%", scrub: true },
      });
    });
    return () => media.revert();
  }, [way]);
  return null;
}
