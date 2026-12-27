"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { gsap, MOTION, ScrollTrigger } from "@/lib/gsap";
import { getIndustryFilters, isIndustry } from "@/lib/industries";
import { Glyph } from "@/themes/developer-experience/components/glyph";
import { world } from "@/themes/developer-experience/world/world";
import type { Industry } from "@/types/project";

type Filter = Industry | "all";

export interface IndexProject {
  slug: string;
  name: string;
  domain: string;
  industry: Industry;
  stack: string;
}

const PARAM = "industry";

/**
 * Every project, one line each. The line under the pointer (or, by touch, in the middle of the
 * window) is the current one: it opens to show its details, and the 3D object beside the list
 * takes that project's shape. The filter is mirrored to `?industry=` so it can be shared.
 */
export function ProjectIndex({
  projects,
  industries,
}: {
  projects: IndexProject[];
  industries: Record<Industry, string>;
}) {
  const t = useTranslations("Portfolio");
  const locale = useLocale();
  const root = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [ready, setReady] = useState(false);
  const [current, setCurrent] = useState<string | null>(null);
  const filters = useMemo(
    () => getIndustryFilters(projects, industries, locale),
    [projects, industries, locale],
  );
  const visible = filter === "all" ? projects : projects.filter((p) => p.industry === filter);

  useEffect(() => {
    const syncFromUrl = () => {
      const value = new URLSearchParams(window.location.search).get(PARAM);
      setFilter(isIndustry(value) ? value : "all");
      setReady(true);
    };
    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, []);

  function select(next: Filter) {
    setFilter(next);
    const url = new URL(window.location.href);
    if (next === "all") url.searchParams.delete(PARAM);
    else url.searchParams.set(PARAM, next);
    window.history.replaceState(window.history.state, "", url);
  }

  function attend(slug: string | null) {
    setCurrent(slug);
    world.choose(slug ? `sig:${slug}` : null);
  }

  // Rows type themselves in when the list or its filter changes, and by touch the row in the
  // middle of the window is the current one.
  useEffect(() => {
    const media = gsap.matchMedia(root);
    media.add(MOTION, () => {
      const rows = gsap.utils.toArray<HTMLElement>(".dx-index > li");
      gsap.set(rows, { "--in": 0 });
      ScrollTrigger.batch(rows, {
        start: "top 94%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, { "--in": 1, duration: 0.8, ease: "expo.out", stagger: 0.05 }),
      });
    });
    media.add(`${MOTION} and (hover: none)`, () => {
      for (const row of gsap.utils.toArray<HTMLElement>(".dx-index > li")) {
        ScrollTrigger.create({
          trigger: row,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (self) => {
            if (!self.isActive) return;
            setCurrent(row.dataset.slug!);
            world.choose(`sig:${row.dataset.slug!}`);
          },
        });
      }
      ScrollTrigger.create({
        trigger: ".dx-index",
        start: "top 55%",
        end: "bottom 55%",
        onToggle: (self) => {
          if (!self.isActive) world.choose(null);
        },
      });
    });
    ScrollTrigger.refresh();
    return () => media.revert();
  }, [filter]);

  const options: { id: Filter; label: string; count: number }[] = [
    { id: "all", label: t("all"), count: projects.length },
    ...filters,
  ];

  return (
    <div ref={root}>
      <div className="dx-query" data-ready={ready || undefined}>
        <span aria-hidden>projects.where(</span>
        <div role="group" aria-label={t("filterLabel")}>
          {options.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => select(option.id)}
              aria-pressed={option.id === filter}
            >
              {option.label} <small>{option.count}</small>
            </button>
          ))}
        </div>
        <span aria-hidden>)</span>
      </div>
      <p role="status" className="sr-only">
        {t("showing", { count: visible.length })}
      </p>
      <ol
        className="dx-index"
        onPointerLeave={(event) => event.pointerType === "mouse" && attend(null)}
      >
        {visible.map((project) => (
          <li
            key={project.slug}
            data-slug={project.slug}
            data-current={project.slug === current || undefined}
          >
            <Link
              href={`/portfolio/${project.slug}`}
              onPointerEnter={(event) => event.pointerType === "mouse" && attend(project.slug)}
              onFocus={(event) => event.target.matches(":focus-visible") && attend(project.slug)}
            >
              <Glyph slug={project.slug} />
              <h2>{project.name}</h2>
              <p>
                <span>{industries[project.industry]}</span>
                <span>{project.domain}</span>
                {project.stack && <span>{project.stack}</span>}
              </p>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
