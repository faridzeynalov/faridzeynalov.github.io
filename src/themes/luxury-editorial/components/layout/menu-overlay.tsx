"use client";

import { useTranslations } from "next-intl";
import { useEffect, type CSSProperties, type RefObject } from "react";
import { LanguageLinks } from "@/components/layout/language-links";
import { LogoMark } from "@/components/layout/logo";
import { Link, usePathname } from "@/i18n/navigation";
import { navItems } from "@/lib/site";
import { useOwner, usePageEnabled } from "@/lib/site-overrides";

/**
 * The full-window menu: the home page's chapters large, every other page small. A native dialog,
 * so focus stays inside, Escape closes it, and focus returns to the button.
 */
export function MenuOverlay({
  ref,
  chapters,
}: {
  ref: RefObject<HTMLDialogElement | null>;
  chapters: { id: string; label: string }[];
}) {
  const t = useTranslations("Nav");
  const owner = useOwner();
  const pathname = usePathname();
  const pageEnabled = usePageEnabled();
  const close = () => ref.current?.close();

  useEffect(() => ref.current?.close(), [pathname, ref]);

  return (
    <dialog ref={ref} className="menu" aria-label={t("menu")} data-lenis-prevent>
      <div className="menu-bar">
        <LogoMark />
        <button type="button" className="menu-button" data-open onClick={close}>
          <span className="sr-only">{t("closeMenu")}</span>
          <i aria-hidden />
          <i aria-hidden />
        </button>
      </div>
      <nav aria-label={t("mobile")}>
        <ul className="menu-chapters">
          {chapters.map((chapter, index) => (
            <li key={chapter.id} style={{ "--i": index } as CSSProperties}>
              {pathname === "/" ? (
                <a href={`#${chapter.id}`} onClick={close}>
                  <span>{chapter.label}</span>
                </a>
              ) : (
                <Link href={`/#${chapter.id}`} onClick={close}>
                  <span>{chapter.label}</span>
                </Link>
              )}
            </li>
          ))}
        </ul>
        <ul className="menu-pages">
          {navItems
            .filter((item) => pageEnabled(item.href))
            .map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={close}
                  aria-current={pathname === item.href ? "page" : undefined}
                >
                  {t(item.key)}
                </Link>
              </li>
            ))}
          <li>
            <Link href="/portal" onClick={close}>
              {t("portal")}
            </Link>
          </li>
        </ul>
      </nav>
      <div className="menu-foot">
        <a href={`mailto:${owner.email}`}>{owner.email}</a>
        <LanguageLinks />
      </div>
    </dialog>
  );
}
