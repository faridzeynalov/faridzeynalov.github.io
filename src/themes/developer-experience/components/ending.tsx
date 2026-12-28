"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { CopyButton } from "@/components/ui/copy-button";
import { useProfile } from "@/data/profile";
import { gsap, MOTION } from "@/lib/gsap";
import { longest } from "@/themes/developer-experience/lib/fit";
import { Letters } from "@/themes/developer-experience/components/letters";

/**
 * How pages end: the pieces have come together as the monogram, and a prompt waits for an answer.
 */
export function Ending({ title, id = "contact" }: { title: string; id?: string }) {
  const t = useTranslations("Common");
  const td = useTranslations("Dx");
  const profile = useProfile();
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const media = gsap.matchMedia(section);
    media.add(MOTION, () => {
      gsap.from(".dx-ending h2 .dx-letter", {
        yPercent: 120,
        ease: "power3.out",
        stagger: 0.03,
        scrollTrigger: { trigger: section.current, start: "top 60%", end: "top 5%", scrub: true },
      });
      gsap.from(".dx-prompt a", {
        clipPath: "inset(0 100% 0 0)",
        duration: 1.1,
        ease: "steps(20)",
        scrollTrigger: { trigger: ".dx-prompt", start: "top 88%" },
      });
    });
    return () => media.revert();
  }, []);

  return (
    <section
      ref={section}
      id={id}
      data-scene="ending"
      className="dx-ending"
      aria-labelledby={`${id}-title`}
    >
      <h2 id={`${id}-title`} style={longest(title)}>
        <span className="sr-only">{title}</span>
        <Letters text={title} />
      </h2>
      <div className="dx-prompt">
        <span aria-hidden>&gt;</span>
        <a href={`mailto:${profile.email}`}>{profile.email}</a>
        <i className="dx-caret" aria-hidden />
        <CopyButton value={profile.email} label={t("copyEmail")} />
      </div>
      <p className="dx-ending-note">{td("endingNote")}</p>
    </section>
  );
}
