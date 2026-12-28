"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { LanguageLinks } from "@/components/layout/language-links";
import { LocalTime } from "@/components/layout/local-time";
import { LogoMark } from "@/components/layout/logo";
import { usePortalUser } from "@/components/layout/portal-menu";
import { Link, usePathname } from "@/i18n/navigation";
import { ScrollTrigger } from "@/lib/gsap";
import { navItems } from "@/lib/site";
import { useOwner, usePageEnabled } from "@/lib/site-overrides";
import { Palette, type PaletteProject } from "@/themes/developer-experience/components/palette";

const LINE = 24;

/**
 * The frame around every page: the site's pages along the top, and along the bottom the status
 * line of an editor, which says where in the document the visitor is.
 */
export function TopBar({ projects }: { projects: PaletteProject[] }) {
  const t = useTranslations("Nav");
  const td = useTranslations("Dx");
  const owner = useOwner();
  const pathname = usePathname();
  const pageEnabled = usePageEnabled();
  const client = usePortalUser();
  const palette = useRef<HTMLDialogElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const share = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLElement>(null);

  useEffect(() => {
    const write = () => {
      // Switching language replaces the document; a last scroll event can still arrive here.
      if (!line.current) return;
      const range = document.documentElement.scrollHeight - window.innerHeight;
      const done = range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0;
      line.current.textContent = String(Math.floor(window.scrollY / LINE) + 1);
      share.current!.textContent = `${Math.round(done * 100)}%`;
      bar.current!.style.setProperty("--done", String(done));
    };
    const trigger = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: write,
      onRefresh: write,
    });
    write();
    return () => trigger.kill();
  }, [pathname]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (palette.current?.open) palette.current.close();
        else palette.current?.showModal();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <header className="dx-top print:hidden">
        <Link href="/" className="dx-mark" aria-label={t("homeLink", { name: owner.name })}>
          <LogoMark />
        </Link>
        <nav aria-label={t("main")} className="dx-pages">
          <ul>
            {navItems
              .filter((item) => item.href !== "/" && pageEnabled(item.href))
              .map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={
                      pathname === item.href
                        ? "page"
                        : pathname.startsWith(`${item.href}/`)
                          ? "true"
                          : undefined
                    }
                  >
                    {t(item.key)}
                  </Link>
                </li>
              ))}
          </ul>
        </nav>
        <div className="dx-tools">
          {client && (
            <Link href="/portal" className="dx-client">
              {t("portalDashboard")}
            </Link>
          )}
          <LanguageLinks />
          <button
            type="button"
            className="dx-find"
            aria-haspopup="dialog"
            aria-label={t("openMenu")}
            onClick={() => palette.current?.showModal()}
          >
            <span aria-hidden>{t("menu")}</span>
            <kbd aria-hidden>⌘K</kbd>
          </button>
        </div>
      </header>

      <aside ref={bar} className="dx-status print:hidden" aria-hidden>
        <p key={pathname} className="dx-status-path">
          ~{pathname === "/" ? "/home" : pathname}
        </p>
        <p className="dx-status-place">
          {td("line")} <span ref={line}>1</span>
        </p>
        <p>
          <span ref={share}>0%</span>
        </p>
        <p className="dx-status-time">
          {owner.name}, <LocalTime /> GMT+4
        </p>
      </aside>
      <Palette ref={palette} projects={projects} />
    </>
  );
}
