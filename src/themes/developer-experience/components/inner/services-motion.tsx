"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap, MOTION } from "@/lib/gsap";
import { world } from "@/themes/developer-experience/world/world";

/** Services: each signature is written as its section arrives, and returns its list. */
export function ServicesMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const media = gsap.matchMedia(root);
    media.add(MOTION, () => {
      for (const service of gsap.utils.toArray<HTMLElement>(".dx-service")) {
        gsap
          .timeline({
            scrollTrigger: {
              trigger: service,
              start: "top 68%",
              onEnter: () => world.pulse(),
            },
          })
          .from(service.querySelector("h2"), {
            clipPath: "inset(0 100% -10% 0)",
            duration: 0.9,
            ease: "steps(22)",
          })
          .from(
            service.querySelectorAll(".dx-returns li"),
            { yPercent: 60, opacity: 0, duration: 0.6, ease: "power3.out", stagger: 0.09 },
            0.35,
          );
        gsap.fromTo(
          service.querySelector(".dx-service-body"),
          { y: 90 },
          {
            y: -50,
            ease: "none",
            scrollTrigger: {
              trigger: service,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      }
      // The process is one signal passing four stations.
      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: ".dx-pipeline",
            start: "top 75%",
            end: "bottom 45%",
            scrub: true,
          },
        })
        .fromTo(".dx-pipeline", { "--signal": 0 }, { "--signal": 1, duration: 1 }, 0)
        .from(".dx-pipeline li > *", { opacity: 0.12, duration: 0.18, stagger: 0.12 }, 0);
    });
    return () => media.revert();
  }, []);
  return <div ref={root}>{children}</div>;
}
