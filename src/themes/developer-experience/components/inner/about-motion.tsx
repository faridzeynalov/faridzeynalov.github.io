"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap, MOTION } from "@/lib/gsap";
import { countUp } from "@/themes/developer-experience/lib/motion";

/** The about page's motion below its title: measured numbers, rules that open, a growing branch. */
export function AboutMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const media = gsap.matchMedia(root);
    media.add(MOTION, () => {
      for (const number of gsap.utils.toArray<HTMLElement>(".dx-stats [data-number]")) {
        gsap
          .timeline({ scrollTrigger: { trigger: number, start: "top 85%" } })
          .add(countUp(number, 1.4));
      }
      gsap.from(".dx-stats li", {
        "--rule": 0,
        duration: 1.2,
        ease: "expo.inOut",
        stagger: 0.12,
        scrollTrigger: { trigger: ".dx-stats", start: "top 82%" },
      } as gsap.TweenVars);
      // Principles slide open from alternate sides, like panes of a split editor.
      gsap.utils.toArray<HTMLElement>(".dx-principles li").forEach((item, index) => {
        gsap.from(item, {
          clipPath: index % 2 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)",
          x: index % 2 ? 80 : -80,
          ease: "power2.out",
          scrollTrigger: { trigger: item, start: "top 92%", end: "top 48%", scrub: true },
        });
      });
      // The branch grows down through the years; each commit lands as it is reached.
      gsap.from(".dx-log-line", {
        scaleY: 0,
        transformOrigin: "50% 0%",
        ease: "none",
        scrollTrigger: { trigger: ".dx-log", start: "top 65%", end: "bottom 60%", scrub: true },
      });
      for (const commit of gsap.utils.toArray<HTMLElement>(".dx-log > li")) {
        gsap
          .timeline({ scrollTrigger: { trigger: commit, start: "top 64%" } })
          .from(commit.querySelector(".dx-node"), { scale: 0, duration: 0.5, ease: "back.out(3)" })
          .from(
            commit.querySelectorAll("h3, p, li"),
            {
              opacity: 0,
              x: -24,
              duration: 0.6,
              ease: "power3.out",
              stagger: 0.05,
            },
            0.08,
          );
      }
      gsap.from(".dx-pairs li", {
        clipPath: "inset(0 100% 0 0)",
        duration: 0.6,
        ease: "steps(16)",
        stagger: 0.09,
        scrollTrigger: { trigger: ".dx-pairs", start: "top 85%" },
      });
    });
    return () => media.revert();
  }, []);
  return <div ref={root}>{children}</div>;
}
