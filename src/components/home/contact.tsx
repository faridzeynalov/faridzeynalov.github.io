"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { Chars } from "@/components/motion/chars";
import { Magnetic } from "@/components/motion/magnetic";
import { CopyButton } from "@/components/ui/copy-button";
import { useProfile } from "@/data/profile";
import { gsap, MOTION } from "@/lib/gsap";

/** The closing words, one behind the ring and one in front of it, and the address itself. */
export function Contact() {
  const t = useTranslations("Home");
  const tc = useTranslations("Common");
  const profile = useProfile();
  const section = useRef<HTMLElement>(null);
  const linkedIn = profile.social.find((link) => link.label === "LinkedIn");

  useEffect(() => {
    const media = gsap.matchMedia(section);
    media.add(MOTION, () => {
      gsap
        .timeline({
          scrollTrigger: {
            trigger: section.current,
            start: "top 60%",
            end: "top -45%",
            scrub: true,
          },
        })
        .from(
          ".contact-first .char",
          { yPercent: 120, stagger: 0.06, duration: 0.6, ease: "power3.out" },
          0,
        )
        .from(
          ".contact-last .char",
          { yPercent: 120, stagger: 0.06, duration: 0.6, ease: "power3.out" },
          0.25,
        )
        .from(".contact-first", { xPercent: 22, duration: 1.2, ease: "none" }, 0)
        .from(".contact-last", { xPercent: -22, duration: 1.2, ease: "none" }, 0)
        .from(".contact-reach", { opacity: 0, y: 40, duration: 0.4 }, 0.8);
    });
    return () => media.revert();
  }, []);

  return (
    <section
      ref={section}
      id="contact"
      data-scene="contact"
      className="scene contact"
      aria-labelledby="contact-title"
    >
      <div className="layer layer-back" aria-hidden>
        <span className="contact-first display">
          <Chars text={t("contactFirst")} />
        </span>
      </div>
      <div className="layer layer-front">
        <h2 id="contact-title" className="contact-last display">
          <span className="sr-only">
            {t("contactFirst")} {t("contactLast")}
          </span>
          <Chars text={t("contactLast")} />
        </h2>
        <div className="contact-reach">
          <p>{t("contactText")}</p>
          <div className="contact-mail">
            <Magnetic strength={0.12}>
              <a href={`mailto:${profile.email}`} className="display">
                {profile.email}
              </a>
            </Magnetic>
            <CopyButton value={profile.email} label={tc("copyEmail")} />
          </div>
          <p className="contact-else">
            {linkedIn && (
              <a href={linkedIn.href} target="_blank" rel="noreferrer" className="text-link">
                LinkedIn
              </a>
            )}
            <a href={`tel:${profile.phoneHref}`} className="text-link">
              {profile.phone}
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
