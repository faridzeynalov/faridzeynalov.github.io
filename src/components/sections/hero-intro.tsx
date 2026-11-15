import type { CSSProperties, ReactNode } from "react";
import { LocalTime } from "@/components/layout/local-time";
import { Enter, RiseLine, TYPE_SPEED, TypeCaret, TypedText } from "@/components/motion/enter";

/** Pause between typed lines (Developer style), in ms. */
const LINE_PAUSE = 180;

interface HeroIntroProps {
  name: string;
  city: string;
  badge: string;
  jobTitle: string;
  tagline: string;
  intro: ReactNode;
  actions: ReactNode;
}

/**
 * The opening screen: a line of facts, the name set as large as the page allows, then the
 * statement and the way in. The lines rise from behind a mask (CSS, so it plays before
 * hydration); in the Developer and 8-bit styles they type out instead.
 */
export function HeroIntro({
  name,
  city,
  badge,
  jobTitle,
  tagline,
  intro,
  actions,
}: HeroIntroProps) {
  const [first, ...rest] = name.split(" ");
  const last = rest.join(" ");
  // When each typed line starts (Developer style): one after another, with a short pause.
  const firstAt = 200;
  const lastAt = firstAt + first.length * TYPE_SPEED + LINE_PAUSE;
  const taglineAt = lastAt + last.length * TYPE_SPEED + LINE_PAUSE + TYPE_SPEED;
  const end = taglineAt + tagline.length * TYPE_SPEED;

  return (
    <div className="flex flex-col md:min-h-[calc(100svh-13rem)]">
      <Enter className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-border pb-4 font-mono text-xs text-fg-subtle uppercase">
        <span className="text-fg">{jobTitle}</span>
        <span className="inline-flex items-center gap-2 normal-case max-sm:hidden">
          <span className="pulse-dot size-1.5 rounded-full bg-emerald-500" aria-hidden />
          {badge}
        </span>
        <span>
          {city} · <LocalTime /> · GMT+4
        </span>
      </Enter>

      {/* Sized against the page width (container units), the name fills the line. */}
      <div className="@container mt-10 md:mt-14">
        <h1
          id="hero-title"
          className="text-[clamp(3.5rem,23cqw,15rem)] leading-[0.84] font-light tracking-[-0.06em] md:text-[clamp(3.5rem,17.5cqw,15rem)] dev:text-[clamp(2.4rem,11cqw,8rem)] dev:leading-[1] dev:font-normal pixel:text-[calc(var(--pixel-scale)*clamp(1.6rem,8.5cqw,5.5rem))] pixel:leading-[1.25]"
        >
          <RiseLine delay={80}>
            <TypedText text={first} delay={firstAt} />
            {/* Between the two lines, so the heading reads "Farid Zeynalov". */}{" "}
          </RiseLine>
          <RiseLine delay={200} className="md:text-right">
            <TypedText text={last} delay={lastAt} />
            <span className="text-accent" aria-hidden>
              .
            </span>
          </RiseLine>
        </h1>
      </div>

      <div className="mt-auto grid gap-8 pt-12 md:grid-cols-12 md:items-end md:gap-6 md:pt-14">
        <p className="text-[clamp(1.75rem,3.6vw,3.25rem)] leading-[1.05] tracking-[-0.035em] md:col-span-7 dev:text-[clamp(1.4rem,2.8vw,2.4rem)] pixel:text-[calc(var(--pixel-scale)*clamp(1rem,2vw,1.6rem))] pixel:leading-[1.5]">
          <RiseLine delay={360}>
            <span
              className="accent-text font-serif text-fg-muted italic"
              style={
                {
                  "--quote-start": `${taglineAt - TYPE_SPEED}ms`,
                  "--quote-end": `${end}ms`,
                } as CSSProperties
              }
            >
              <TypedText text={tagline} delay={taglineAt} />
            </span>
            <TypeCaret delay={end} />
          </RiseLine>
        </p>
        <div className="md:col-span-5 md:pl-6">
          <Enter as="p" delay={520} className="max-w-md text-pretty text-fg-muted md:text-[17px]">
            {intro}
          </Enter>
          <Enter delay={640} className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-4">
            {actions}
          </Enter>
        </div>
      </div>
    </div>
  );
}
