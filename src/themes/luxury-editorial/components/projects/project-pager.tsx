import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Project } from "@/types/project";

/** The next project's name closes the page at full size; the previous one waits quietly below. */
export function ProjectPager({ previous, next }: { previous: Project; next: Project }) {
  const t = useTranslations("Project");
  return (
    <nav aria-label={t("moreProjects")}>
      <Link href={`/portfolio/${next.slug}`} rel="next" className="case-next" data-cursor="open">
        <span>{t("nextProject")}</span>
        <strong>{next.name}</strong>
      </Link>
      <p className="case-ways">
        <Link href={`/portfolio/${previous.slug}`} rel="prev" className="text-link">
          <span className="sr-only">{t("previousProject")}: </span>
          <span aria-hidden>← </span>
          {previous.name}
        </Link>
        <Link href="/portfolio" className="text-link">
          {t("allProjects")}
        </Link>
      </p>
    </nav>
  );
}
