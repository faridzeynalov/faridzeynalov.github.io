import { ArrowLeft, ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/project";

/** Previous / next project navigation. */
export function ProjectPager({ previous, next }: { previous: Project; next: Project }) {
  const t = useTranslations("Project");
  return (
    <nav aria-label={t("moreProjects")} className="grid gap-3 sm:grid-cols-2">
      <PagerLink project={previous} direction="previous" />
      <PagerLink project={next} direction="next" />
    </nav>
  );
}

function PagerLink({ project, direction }: { project: Project; direction: "previous" | "next" }) {
  const t = useTranslations("Project");
  const isNext = direction === "next";
  const Icon = isNext ? ArrowRight : ArrowLeft;

  return (
    <Link
      href={`/portfolio/${project.slug}`}
      rel={isNext ? "next" : "prev"}
      className={cn(
        "group relative flex flex-col gap-2 overflow-hidden rounded-2xl border border-border bg-bg-elevated p-6 transition-colors duration-300 hover:border-border-strong",
        "classic:rounded-none classic:border-x-0 classic:border-b-0 classic:bg-transparent classic:px-0 classic:py-8",
        isNext && "sm:items-end sm:text-right",
      )}
    >
      <span
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-20"
        style={{
          background: `radial-gradient(70% 90% at ${isNext ? "100%" : "0%"} 50%, ${project.accent}, transparent 70%)`,
        }}
        aria-hidden
      />
      <span className="relative inline-flex items-center gap-2 font-mono text-xs text-fg-subtle uppercase">
        {!isNext && (
          <Icon className="size-3.5 transition-transform group-hover:-translate-x-1" aria-hidden />
        )}
        {isNext ? t("nextProject") : t("previousProject")}
        {isNext && (
          <Icon className="size-3.5 transition-transform group-hover:translate-x-1" aria-hidden />
        )}
      </span>
      <span className="relative text-xl font-semibold tracking-tight transition-colors classic:text-[clamp(1.8rem,4vw,3.5rem)] classic:leading-[1] classic:font-light classic:tracking-[-0.05em] classic:group-hover:text-accent">
        {project.name}
      </span>
      <span className="relative font-mono text-xs text-fg-subtle">{project.domain}</span>
    </Link>
  );
}
