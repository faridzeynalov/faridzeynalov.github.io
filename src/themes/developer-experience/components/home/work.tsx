"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { SelectedProject } from "@/data/home-work";
import { Link } from "@/i18n/navigation";
import { gsap, MOTION, ScrollTrigger } from "@/lib/gsap";
import { world } from "@/themes/developer-experience/world/world";

/** Where each project's node stands on the branch, as a share of the track's height. */
const HEIGHTS = [0.3, 0.62, 0.42, 0.7, 0.26, 0.56, 0.36, 0.66, 0.3, 0.52];
const WIDTH = 1000;

/** One line through every node, eased like a branch in a commit graph. */
function branch(count: number) {
  const at = (i: number) => [(i + 0.5) * WIDTH, HEIGHTS[i % HEIGHTS.length] * 1000] as const;
  let path = `M 0 ${at(0)[1]} L ${at(0)[0]} ${at(0)[1]}`;
  for (let i = 1; i < count; i++) {
    const [x0, y0] = at(i - 1);
    const [x1, y1] = at(i);
    const bend = (x0 + x1) / 2;
    path += ` L ${bend - 130} ${y0} C ${bend} ${y0} ${bend} ${y1} ${bend + 130} ${y1} L ${x1} ${y1}`;
  }
  return `${path} L ${count * WIDTH} ${at(count - 1)[1]}`;
}

/**
 * The selected projects along one horizontal line. Scrolling travels it sideways; at each node the
 * 3D object becomes that project's own shape, grown from its address.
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
      const track = root.querySelector<HTMLElement>(".dx-track")!;
      const items = gsap.utils.toArray<HTMLElement>(".dx-track li", root);
      const path = root.querySelector<SVGPathElement>(".dx-branch-done")!;
      let reached = 0;
      let inside = false;
      // The object takes the project's shape only while the section is in the window, also when a
      // jump (a link, the End key) passes over the whole of it.
      const show = () => {
        setActive(reached);
        world.choose(inside ? `sig:${projects[reached].slug}` : null);
      };
      const run = () => track.scrollWidth - root.clientWidth;
      const travel = gsap.to(track, {
        x: () => -run(),
        ease: "none",
        scrollTrigger: {
          trigger: root,
          // The first project stays a moment once the section has locked in place.
          start: "top -35%",
          end: "bottom bottom",
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const index = Math.round(self.progress * (count - 1));
            if (index === reached) return;
            reached = index;
            show();
          },
        },
      });
      ScrollTrigger.create({
        trigger: root,
        start: "top 45%",
        end: "bottom 60%",
        onToggle: (self) => {
          inside = self.isActive;
          show();
        },
      });
      gsap.fromTo(
        path,
        { strokeDashoffset: 1 },
        {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: { trigger: root, start: "top 60%", end: "bottom bottom", scrub: true },
        },
      );
      // Names pass a little faster than the line they hang on.
      for (const item of items) {
        gsap.fromTo(
          item.querySelector(".dx-work-name"),
          { x: "16vw" },
          {
            x: "-10vw",
            ease: "none",
            scrollTrigger: {
              trigger: item,
              containerAnimation: travel,
              start: "left right",
              end: "right left",
              scrub: true,
            },
          },
        );
      }
      const focus = (event: FocusEvent) => {
        const index = items.findIndex((item) => item.contains(event.target as Node));
        if (index < 0 || !(event.target as Element).matches(":focus-visible")) return;
        const { start, end } = travel.scrollTrigger!;
        // The browser may have scrolled the clipped box itself to reach the link.
        track.parentElement!.scrollLeft = 0;
        window.scrollTo({
          top: start + (index / Math.max(1, count - 1)) * (end - start),
          behavior: "instant",
        });
      };
      root.addEventListener("focusin", focus);
      return () => {
        root.removeEventListener("focusin", focus);
        world.choose(null);
      };
    });
    return () => media.revert();
  }, [projects, count]);

  return (
    <section
      ref={section}
      id="work"
      data-scene="work"
      className="dx-work"
      aria-labelledby="dx-work-title"
      style={{ "--count": count } as CSSProperties}
    >
      <div className="dx-work-stage">
        <header>
          <h2 id="dx-work-title">{t("workTitle")}</h2>
          <Link href="/portfolio" className="dx-link">
            {t("allProjects", { count: total })}
          </Link>
        </header>
        <div className="dx-track">
          <svg
            className="dx-branch"
            viewBox={`0 0 ${count * WIDTH} 1000`}
            preserveAspectRatio="none"
            aria-hidden
          >
            <path d={branch(count)} />
            <path d={branch(count)} className="dx-branch-done" pathLength={1} />
          </svg>
          <ol>
            {projects.map((project, index) => (
              <li
                key={project.slug}
                data-active={index === active || undefined}
                style={{ "--y": HEIGHTS[index % HEIGHTS.length] } as CSSProperties}
              >
                <Link href={`/portfolio/${project.slug}`} className="dx-work-link">
                  <i className="dx-node" aria-hidden />
                  <span className="dx-work-name">{project.title}</span>
                  <span className="dx-work-meta">
                    <span>{industries[project.industry]}</span>
                    <span>{project.domain}</span>
                    {project.stack[0] && <span>{project.stack[0]}</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
        <p className="dx-work-count" aria-hidden>
          <b>{String(active + 1).padStart(2, "0")}</b> / {String(count).padStart(2, "0")}
        </p>
      </div>
    </section>
  );
}
