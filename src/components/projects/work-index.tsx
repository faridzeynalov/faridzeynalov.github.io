"use client";

import { ArrowUpRight } from "lucide-react";
import { useMotionValue, useSpring } from "motion/react";
import * as m from "motion/react-m";
import Image, { type StaticImageData } from "next/image";
import { useState } from "react";
import { Reveal } from "@/components/motion/reveal";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export interface WorkIndexItem {
  slug: string;
  name: string;
  domain: string;
  industry: string;
  thumb?: StaticImageData;
}

/**
 * The work as an index: one large name per row. Over a row, the others dim, the name slides and a
 * preview of the site follows the pointer (fine pointers only; on touch it's a plain list).
 */
export function WorkIndex({ items, viewLabel }: { items: WorkIndexItem[]; viewLabel: string }) {
  const [active, setActive] = useState<number | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const followX = useSpring(x, { stiffness: 260, damping: 30, mass: 0.6 });
  const followY = useSpring(y, { stiffness: 260, damping: 30, mass: 0.6 });

  return (
    <div
      className="relative"
      onPointerMove={(event) => {
        x.set(event.clientX);
        y.set(event.clientY);
      }}
      onPointerLeave={() => setActive(null)}
    >
      <ol className="border-t border-border">
        {items.map((item, index) => (
          <li key={item.slug}>
            <Reveal delay={Math.min(index, 6) * 0.05}>
              <Link
                href={`/portfolio/${item.slug}`}
                onPointerEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
                onBlur={() => setActive(null)}
                className={cn(
                  "group grid grid-cols-[2.5rem_minmax(0,1fr)] items-baseline gap-x-3 border-b border-border py-5 transition-opacity duration-500 md:grid-cols-[4rem_minmax(0,1fr)_auto] md:py-7",
                  active !== null && active !== index && "md:opacity-35",
                )}
              >
                <span className="font-mono text-xs text-fg-subtle tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="display-face min-w-0 text-[clamp(2rem,6.4vw,5.75rem)] leading-[0.95] font-light tracking-[-0.045em] wrap-anywhere transition-[translate,color] duration-700 ease-out-expo group-hover:translate-x-3 group-hover:text-accent md:group-hover:translate-x-6 dev:text-[clamp(1.5rem,4.4vw,3.6rem)] pixel:text-[calc(var(--pixel-scale)*clamp(1rem,3vw,2.2rem))] pixel:leading-[1.4]">
                  {item.name}
                </span>
                <span className="col-start-2 mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-fg-subtle uppercase md:col-start-3 md:mt-0 md:flex-col md:items-end">
                  <span>{item.industry}</span>
                  <span className="inline-flex items-center gap-1 normal-case">
                    {item.domain}
                    <ArrowUpRight
                      className="size-3.5 transition-transform duration-500 ease-out-expo group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden
                    />
                  </span>
                </span>
              </Link>
            </Reveal>
          </li>
        ))}
      </ol>

      {/* The preview that follows the pointer: every thumbnail is stacked, the active one shown. */}
      <m.div
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-40 hidden w-[min(26rem,32vw)] motion-reduce:hidden pointer-fine:block"
        style={{ x: followX, y: followY, translateX: "-50%", translateY: "-55%" }}
      >
        <div
          className={cn(
            "relative aspect-[8/5] overflow-hidden rounded-md shadow-float transition-[scale,opacity] duration-500 ease-out-expo",
            active === null ? "scale-75 opacity-0" : "scale-100 opacity-100",
          )}
        >
          {items.map((item, index) =>
            item.thumb ? (
              <Image
                key={item.slug}
                src={item.thumb}
                alt=""
                sizes="420px"
                className={cn(
                  "absolute inset-0 size-full object-cover object-top transition-[clip-path,scale] duration-700 ease-out-expo",
                  index === active
                    ? "scale-100 [clip-path:inset(0_0_0_0)]"
                    : "scale-110 [clip-path:inset(100%_0_0_0)]",
                )}
              />
            ) : null,
          )}
          <span className="absolute bottom-3 left-3 rounded-pill bg-bg/85 px-3 py-1 font-mono text-[11px] text-fg backdrop-blur">
            {viewLabel}
          </span>
        </div>
      </m.div>
    </div>
  );
}
