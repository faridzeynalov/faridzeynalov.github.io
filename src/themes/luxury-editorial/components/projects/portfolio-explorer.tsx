"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import { getIndustryFilters, isIndustry } from "@/lib/industries";
import type { Industry, Project } from "@/types/project";

type Filter = Industry | "all";

const PARAM = "industry";

/**
 * Every project as an index of names; the screenshots wait on the project's own page. The filter
 * is mirrored to `?industry=` so a filtered list can be shared (read on the client, because the
 * page is prerendered).
 */
export function PortfolioExplorer({
  projects,
  industryLabels,
}: {
  projects: Project[];
  industryLabels: Record<Industry, string>;
}) {
  const t = useTranslations("Portfolio");
  const locale = useLocale();
  const [filter, setFilter] = useState<Filter>("all");
  /** Set once the filters respond (tests wait for it). */
  const [ready, setReady] = useState(false);
  const filters = useMemo(
    () => getIndustryFilters(projects, industryLabels, locale),
    [projects, industryLabels, locale],
  );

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

  const visible = filter === "all" ? projects : projects.filter((p) => p.industry === filter);
  const options: { id: Filter; label: string; count: number }[] = [
    { id: "all", label: t("all"), count: projects.length },
    ...filters,
  ];

  return (
    <div>
      <div
        role="group"
        aria-label={t("filterLabel")}
        data-ready={ready || undefined}
        className="index-filters"
      >
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => select(option.id)}
            aria-pressed={option.id === filter}
          >
            {option.label}
            <sup>{option.count}</sup>
          </button>
        ))}
      </div>

      <p role="status" className="sr-only">
        {t("showing", { count: visible.length })}
      </p>

      {visible.length === 0 ? (
        <div className="py-24">
          <p className="display text-4xl">{t("emptyTitle")}</p>
          <button type="button" className="text-link mt-4" onClick={() => select("all")}>
            {t("showAll")}
          </button>
        </div>
      ) : (
        <ol className="index-list">
          {visible.map((project) => (
            <li key={project.slug}>
              <Link href={`/portfolio/${project.slug}`} className="index-row" data-cursor="open">
                <h2>{project.name}</h2>
                <p>{industryLabels[project.industry]}</p>
                <p>{project.domain}</p>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
