"use client";

import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { LanguageLinks } from "@/components/layout/language-links";
import { LogoMark } from "@/components/layout/logo";
import { Link, usePathname } from "@/i18n/navigation";
import { navItems } from "@/lib/site";
import { useOwner, usePageEnabled } from "@/lib/site-overrides";
import { world } from "@/themes/developer-experience/world/world";

export interface PaletteProject {
  slug: string;
  name: string;
  domain: string;
}

interface Item {
  href: string;
  label: string;
  note?: string;
  slug?: string;
}

/** Letters without their marks and case, so "sulh" finds "Sülh". */
const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replaceAll("ı", "i")
    .replaceAll("ə", "e");

/**
 * The menu as a command palette: every page and every project, narrowed by typing. A native
 * dialog, so focus stays inside and Escape closes it; the arrow keys walk the list.
 *
 * Without room for the pages in the top bar (phones and tablets) it opens as a plain menu instead:
 * only the pages, as large links, without the search and its keyboard.
 */
export function Palette({
  ref,
  projects,
}: {
  ref: RefObject<HTMLDialogElement | null>;
  projects: PaletteProject[];
}) {
  const t = useTranslations("Nav");
  const td = useTranslations("Dx");
  const owner = useOwner();
  const pathname = usePathname();
  const pageEnabled = usePageEnabled();
  const [query, setQuery] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const close = () => ref.current?.close();

  useEffect(() => ref.current?.close(), [pathname, ref]);

  const { pages, works } = useMemo(() => {
    const needle = plain(query.trim());
    const matches = (item: Item) => !needle || plain(`${item.label} ${item.note}`).includes(needle);
    const all: Item[] = [
      ...navItems
        .filter((item) => pageEnabled(item.href))
        .map((item) => ({ href: item.href, label: t(item.key), note: item.href })),
      { href: "/portal", label: t("portal"), note: "/portal" },
    ];
    return {
      pages: all.filter(matches),
      works: projects
        .map((project) => ({
          href: `/portfolio/${project.slug}`,
          label: project.name,
          note: project.domain,
          slug: project.slug,
        }))
        .filter(matches),
    };
  }, [query, projects, t, pageEnabled]);

  function onKeyDown(event: KeyboardEvent) {
    const links = [...list.current!.querySelectorAll<HTMLAnchorElement>("a")];
    if (!links.length) return;
    const at = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (event.key === "ArrowDown") links[(at + 1) % links.length].focus();
    else if (event.key === "ArrowUp") {
      if (at <= 0) ref.current!.querySelector("input")!.focus();
      else links[at - 1].focus();
    } else if (event.key === "Enter" && at === -1) links[0].click();
    else return;
    event.preventDefault();
  }

  const group = (kind: "pages" | "projects", items: Item[]) =>
    items.length > 0 && (
      <section data-group={kind}>
        <h2>{td(kind)}</h2>
        <ul>
          {items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={close}
                aria-current={
                  pathname === item.href
                    ? "page"
                    : item.href !== "/" && pathname.startsWith(`${item.href}/`)
                      ? "true"
                      : undefined
                }
              >
                <span>{item.label}</span>
                <small>{item.note}</small>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    );

  return (
    <dialog
      ref={ref}
      className="dx-palette"
      aria-label={t("menu")}
      data-lenis-prevent
      onKeyDown={onKeyDown}
      onClose={() => {
        setQuery("");
        world.pulse();
      }}
      onClick={(event) => event.target === event.currentTarget && close()}
    >
      <div className="dx-palette-box">
        <div className="dx-menu-top">
          <span className="dx-mark" aria-hidden>
            <LogoMark />
          </span>
          <button type="button" className="dx-find" onClick={close} aria-label={t("closeMenu")}>
            <span aria-hidden>{td("close")}</span>
          </button>
        </div>
        <div className="dx-palette-ask">
          <label htmlFor="dx-query" className="sr-only">
            {td("find")}
          </label>
          <span aria-hidden>&gt;</span>
          <input
            id="dx-query"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={td("find")}
            autoComplete="off"
            spellCheck={false}
          />
          <button type="button" onClick={close}>
            <span className="sr-only">{t("closeMenu")}</span>
            <kbd aria-hidden>esc</kbd>
          </button>
        </div>
        <div ref={list} className="dx-palette-list">
          {group("pages", pages)}
          {pageEnabled("/portfolio") && group("projects", works)}
          {pages.length + works.length === 0 && (
            <p className="dx-palette-none">{td("nothing", { query })}</p>
          )}
        </div>
        <div className="dx-palette-foot">
          <a href={`mailto:${owner.email}`}>{owner.email}</a>
          <LanguageLinks />
        </div>
      </div>
    </dialog>
  );
}
