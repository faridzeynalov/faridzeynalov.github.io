"use client";

import { useTranslations } from "next-intl";
import { useRef } from "react";
import { LanguageLinks } from "@/components/layout/language-links";
import { LogoMark } from "@/components/layout/logo";
import { MenuOverlay } from "@/themes/luxury-editorial/components/layout/menu-overlay";
import { usePortalUser } from "@/components/layout/portal-menu";
import { Link, usePathname } from "@/i18n/navigation";
import { useOwner, useSiteOverrides } from "@/lib/site-overrides";

/** The home page's chapters: the menu on every page. */
export function useChapters() {
  const t = useTranslations("Home");
  const home = useSiteOverrides().pages?.home;
  const on = (section: string) => home?.[section] !== false;
  return [
    { id: "work", label: t("workTitle"), shown: on("selectedWork") },
    { id: "about", label: t("aboutTitle"), shown: on("about") },
    { id: "skills", label: t("skillsTitle"), shown: on("skills") },
    { id: "contact", label: t("contactTitle"), shown: on("contact") },
  ].filter((chapter) => chapter.shown);
}

export function SiteHeader() {
  const t = useTranslations("Nav");
  const owner = useOwner();
  const pathname = usePathname();
  const chapters = useChapters();
  const client = usePortalUser();
  const menu = useRef<HTMLDialogElement>(null);

  return (
    <>
      <header className="site-header print:hidden">
        <Link href="/" className="site-mark" aria-label={t("homeLink", { name: owner.name })}>
          <LogoMark />
        </Link>
        <nav aria-label={t("main")} className="site-nav">
          <ul>
            {chapters.map((chapter) => (
              <li key={chapter.id}>
                {pathname === "/" ? (
                  <a href={`#${chapter.id}`}>{chapter.label}</a>
                ) : (
                  <Link href={`/#${chapter.id}`}>{chapter.label}</Link>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <div className="site-tools">
          {client && (
            <Link href="/portal" className="site-client">
              {t("portalDashboard")}
            </Link>
          )}
          <LanguageLinks />
          <button
            type="button"
            className="menu-button"
            aria-haspopup="dialog"
            onClick={() => menu.current?.showModal()}
          >
            <span className="sr-only">{t("openMenu")}</span>
            <i aria-hidden />
            <i aria-hidden />
          </button>
        </div>
      </header>
      <MenuOverlay ref={menu} chapters={chapters} />
    </>
  );
}
