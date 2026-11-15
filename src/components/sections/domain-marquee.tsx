import { Fragment, type CSSProperties } from "react";
import { useTranslations } from "next-intl";
import type { Project } from "@/types/project";

/**
 * Every shipped domain, as one slow band of large type across the full width, with a star
 * between names. Pauses on hover; static and wrapped for reduced motion.
 */
export function DomainMarquee({ projects }: { projects: Project[] }) {
  const t = useTranslations("Marquee");
  const domains = projects.map((project) => project.domain);
  const row = (copy: boolean) =>
    domains.map((domain, index) => (
      <Fragment key={`${domain}${copy ? "-copy" : ""}`}>
        <li
          aria-hidden={copy || undefined}
          className={
            index % 2
              ? "text-fg-subtle motion-reduce:text-fg-muted"
              : "text-fg motion-reduce:text-fg-muted"
          }
        >
          {domain}
        </li>
        <li aria-hidden className="text-accent motion-reduce:hidden">
          ✳
        </li>
      </Fragment>
    ));

  return (
    <section
      aria-label={t("ariaLabel")}
      className="overflow-hidden border-y border-border py-8 md:py-12"
    >
      <p className="container-page mb-5 font-mono text-xs text-fg-subtle uppercase md:mb-7">
        ({domains.length}) {t("label")}
      </p>
      <div className="group">
        <ul
          className="display-face flex w-max animate-marquee items-center gap-[0.45em] text-[clamp(2.5rem,7vw,6.5rem)] leading-none font-light tracking-[-0.045em] whitespace-nowrap group-hover:[animation-play-state:paused] motion-reduce:container-page motion-reduce:w-full motion-reduce:animate-none motion-reduce:flex-wrap motion-reduce:text-2xl dev:text-[clamp(1.8rem,5vw,4.5rem)] pixel:text-[calc(var(--pixel-scale)*clamp(1.2rem,3.4vw,2.8rem))]"
          style={{ "--marquee-duration": "140s" } as CSSProperties}
        >
          {row(false)}
          <span className="contents motion-reduce:hidden">{row(true)}</span>
        </ul>
      </div>
    </section>
  );
}
