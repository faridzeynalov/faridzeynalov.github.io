"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { useProfile } from "@/data/profile";
import { gsap, MOTION } from "@/lib/gsap";
import { world } from "@/themes/developer-experience/world/world";

/**
 * The toolkit as what it is in every file: import statements. Each types itself in with the
 * scroll; pointing at one holds it and lets the others go.
 */
export function Skills() {
  const t = useTranslations("Home");
  const profile = useProfile();
  const section = useRef<HTMLElement>(null);
  const [held, setHeld] = useState<number | null>(null);

  useEffect(() => {
    const media = gsap.matchMedia(section);
    media.add(MOTION, () => {
      for (const group of gsap.utils.toArray<HTMLElement>(".dx-import")) {
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: group, start: "top 90%", end: "top 42%", scrub: true },
          })
          .from(group.querySelector(".dx-import-head"), {
            clipPath: "inset(0 100% 0 0)",
            duration: 0.3,
          })
          .from(group.querySelectorAll("li"), {
            clipPath: "inset(0 100% 0 0)",
            duration: 0.4,
            stagger: 0.16,
          })
          .from(group.querySelector(".dx-import-from"), { opacity: 0, duration: 0.2 });
      }
    });
    return () => media.revert();
  }, []);

  return (
    <section
      ref={section}
      id="skills"
      data-scene="skills"
      className="dx-skills"
      aria-labelledby="dx-skills-title"
    >
      <h2 id="dx-skills-title">{t("skillsTitle")}</h2>
      <div onPointerLeave={() => setHeld(null)}>
        {profile.skills.map((group, index) => (
          <div
            key={group.title}
            className="dx-import"
            data-state={held === null ? undefined : held === index ? "held" : "left"}
            onPointerEnter={(event) => {
              if (event.pointerType !== "mouse") return;
              setHeld(index);
              world.pulse();
            }}
          >
            <p className="dx-import-head" aria-hidden>
              <em>import</em> {"{"}
            </p>
            <ul aria-label={group.title}>
              {group.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <div className="dx-import-from">
              <p aria-hidden>
                {"}"} <em>from</em>
              </p>
              <h3>{group.title}</h3>
              <p>{group.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
