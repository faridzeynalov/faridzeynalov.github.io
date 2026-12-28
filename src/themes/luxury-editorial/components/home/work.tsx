"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Chars, type CharOrder } from "@/components/motion/chars";
import type { SelectedProject } from "@/data/home-work";
import { Link } from "@/i18n/navigation";
import { gsap, MOTION, ScrollTrigger } from "@/lib/gsap";

const ORDERS: CharOrder[] = ["start", "centre", "edges", "end", "scatter"];
/** How far each name's resting place is indented, as a share of the room it leaves in its row. */
const INDENT = [0, 0.55, 0.12, 0.8, 0.3, 1, 0.05, 0.62, 0.2, 0.9];

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The projects as names only. The stage holds still while scrolling turns the list: each name
 * travels in from one side, stops in the middle, is set in italics in front of the sculpture, and
 * passes on behind it.
 */
export function Work({
  projects,
  industries,
  total,
}: {
  projects: SelectedProject[];
  industries: Record<string, string>;
  total: number;
}) {
  const t = useTranslations("Home");
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const count = projects.length;

  useEffect(() => {
    const media = gsap.matchMedia(section);
    media.add(MOTION, () => {
      const root = section.current!;
      const back = gsap.utils.toArray<HTMLElement>(".work-back li", root);
      const front = gsap.utils.toArray<HTMLElement>(".work-front li", root);
      const dwell = gsap.parseEase("power2.inOut");
      let room: number[] = [];
      let pitch = 0;
      let travel = 0;
      const measure = () => {
        const width = root.clientWidth;
        const gutter = parseFloat(getComputedStyle(root).getPropertyValue("--gutter-px")) || 24;
        const narrow = width < 768;
        pitch = window.innerHeight * (narrow ? 0.19 : 0.235);
        travel = width * (narrow ? 0.16 : 0.13);
        room = front.map((item) => Math.max(0, width - item.offsetWidth - gutter * 2));
      };
      let shown = -1;
      const place = (progress: number) => {
        const raw = progress * (count - 1);
        const at = Math.floor(raw) + dwell(raw - Math.floor(raw));
        for (let i = 0; i < count; i++) {
          const away = i - at;
          const far = Math.min(Math.abs(away), 1);
          const side = i % 2 ? -1 : 1;
          const x =
            INDENT[i % INDENT.length] * room[i] +
            (away * Math.sqrt(far) + (i - raw) * 0.2) * travel * side;
          const y = away * pitch;
          const scale = 1 - far * 0.42;
          const near = Math.abs(away) < 3.2;
          gsap.set(back[i], {
            x,
            y,
            scale,
            yPercent: -50,
            opacity: near
              ? gsap.utils.clamp(0, 1, far * 2.2 - 1) * (0.42 - Math.min(Math.abs(away), 3) * 0.12)
              : 0,
          });
          gsap.set(front[i], { x, y, scale, yPercent: -50 });
        }
        const nearest = Math.round(at);
        if (nearest !== shown) {
          shown = nearest;
          setActive(nearest);
        }
      };
      measure();
      const trigger = ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => place(self.progress),
        onRefresh: (self) => {
          measure();
          place(self.progress);
        },
      });
      place(trigger.progress);
      // The meta lines and the first name arrive with the stage.
      gsap.from(".work-title, .work-foot", {
        opacity: 0,
        scrollTrigger: { trigger: root, start: "top 40%", end: "top top", scrub: true },
      });
      const focus = (event: FocusEvent) => {
        const index = front.findIndex((item) => item.contains(event.target as Node));
        const link = front[index]?.querySelector("a");
        if (index < 0 || !link?.matches(":focus-visible")) return;
        const span = trigger.end - trigger.start;
        window.scrollTo({ top: trigger.start + (index / (count - 1)) * span, behavior: "instant" });
      };
      root.addEventListener("focusin", focus);
      return () => {
        root.removeEventListener("focusin", focus);
        gsap.set([...back, ...front], { clearProps: "all" });
      };
    });
    return () => media.revert();
  }, [count]);

  return (
    <section
      ref={section}
      id="work"
      data-scene="work"
      className="scene work"
      aria-labelledby="work-title"
      style={{ "--count": count } as React.CSSProperties}
    >
      <div className="layer layer-back" aria-hidden>
        <ul className="work-list work-back">
          {projects.map((project) => (
            <li key={project.slug} className="display">
              {project.title}
            </li>
          ))}
        </ul>
      </div>
      <div className="layer layer-front">
        <h2 id="work-title" className="work-title">
          {t("workTitle")}
        </h2>
        <ol className="work-list work-front">
          {projects.map((project, index) => (
            <li key={project.slug} data-active={index === active || undefined}>
              <Link href={`/portfolio/${project.slug}`} className="work-link" data-cursor="open">
                <span className="display">
                  <span className="sr-only">{project.title}</span>
                  <Chars text={project.title} order={ORDERS[index % ORDERS.length]} />
                </span>
                <span className="work-arrow" aria-hidden />
              </Link>
              <p className="work-flat-meta">{industries[project.industry]}</p>
            </li>
          ))}
        </ol>
        <div className="work-foot">
          <p className="work-count" aria-hidden>
            <span className="work-digits">
              {projects.map((project, index) => (
                <span key={project.slug} data-state={index - active}>
                  {pad(index + 1)}
                </span>
              ))}
            </span>
            <i />
            <span>{pad(count)}</span>
          </p>
          <div className="work-meta" aria-hidden>
            {projects.map((project, index) => (
              <p key={project.slug} data-state={Math.sign(index - active)}>
                <span>{industries[project.industry]}</span>
                <span>{project.domain}</span>
              </p>
            ))}
          </div>
          <Link href="/portfolio" className="text-link">
            {t("allProjects", { count: total })}
          </Link>
        </div>
      </div>
    </section>
  );
}
