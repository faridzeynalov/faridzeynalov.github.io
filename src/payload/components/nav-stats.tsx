import type { Payload, TypedUser } from "payload";
import { countNew, SEEN_KEY, type Seen } from "@/payload/comments-seen";
import { getAdminStats, LOCALES } from "@/payload/components/admin-stats";
import { PanelStylePicker } from "@/payload/components/panel-style";
import { PANEL_STYLE_COOKIE, toPanelStyle } from "@/payload/components/panel-style-shared";
import { cookies } from "next/headers";
import Link from "next/link";

const copy = {
  az: {
    health: "Tərcümələr",
    complete: "Hamısı doldurulub",
    missing: (count: number) => `${count} mətn boşdur`,
    style: "Panel üslubu",
  },
  en: {
    health: "Translations",
    complete: "All filled in",
    missing: (count: number) => `${count} texts empty`,
    style: "Panel style",
  },
  ru: {
    health: "Переводы",
    complete: "Всё заполнено",
    missing: (count: number) => `Пустых текстов: ${count}`,
    style: "Стиль панели",
  },
} as const;

type Props = { payload: Payload; i18n: { language: string }; user?: TypedUser | null };

/** Client comments the signed-in admin hasn't seen yet (see comments-seen.ts). */
async function newComments(payload: Payload, user?: TypedUser | null) {
  if (user?.collection !== "users") return 0;
  const [{ docs: preference }, { docs: comments }] = await Promise.all([
    payload.find({
      collection: "payload-preferences",
      where: {
        key: { equals: SEEN_KEY },
        "user.value": { equals: user.id },
        "user.relationTo": { equals: "users" },
      },
      depth: 0,
      limit: 1,
    }),
    payload.find({
      collection: "project-comments",
      where: { "author.relationTo": { equals: "clients" } },
      select: { project: true, author: true, createdAt: true },
      depth: 0,
      pagination: false,
    }),
  ]);
  return countNew(comments, preference[0]?.value as Seen | undefined).total;
}

/** Contact messages not opened yet; none where the database doesn't have the table (previews). */
async function unreadMessages(payload: Payload, user?: TypedUser | null) {
  if (user?.collection !== "users") return 0;
  return payload
    .count({ collection: "contact-messages", where: { read: { not_equals: true } } })
    .then((result) => result.totalDocs)
    .catch(() => 0);
}

/**
 * Count badges for the sidebar links, as CSS custom properties on each link's id (Payload renders
 * the links itself): muted counts, and accented ones for things that need attention. Also renders
 * the chosen panel style as a marker element that custom.css reads with :has(), so it is there
 * with the first paint without any script.
 */
export async function NavBadges({ payload, user }: Props) {
  const [stats, unread, messages] = await Promise.all([
    getAdminStats(payload),
    newComments(payload, user),
    unreadMessages(payload, user),
  ]);
  const empty = Object.values(stats.emptyTranslations).reduce((sum, count) => sum + count, 0);
  const badges: [string, number, boolean][] = [
    ["nav-projects", stats.projects, false],
    ["nav-services", stats.services, false],
    ["nav-process-steps", stats.process, false],
    ["nav-faq", stats.faq, false],
    ["nav-translations", empty || stats.translations, empty > 0],
    // Only when there is something new.
    ...(unread ? [["nav-project-comments", unread, true] as [string, number, boolean]] : []),
    ...(messages ? [["nav-contact-messages", messages, true] as [string, number, boolean]] : []),
  ];
  const css = badges
    .map(
      ([id, value, attention]) =>
        `#${id}{--fz-badge:"${value}";${attention ? "--fz-badge-bg:var(--fz-accent);--fz-badge-fg:var(--fz-accent-fg);" : ""}}`,
    )
    .join("");
  return (
    <>
      <span hidden data-fz-style-marker={await currentStyle()} />
      <style dangerouslySetInnerHTML={{ __html: css }} />
    </>
  );
}

/**
 * The bottom of the sidebar: how complete the translations are in each language (like a usage
 * meter), the panel style picker and a link to the live site.
 */
export async function NavFooter({ payload, i18n }: Props) {
  const text = copy[i18n.language as keyof typeof copy] ?? copy.en;
  const stats = await getAdminStats(payload);
  const empty = Object.values(stats.emptyTranslations).reduce((sum, count) => sum + count, 0);
  const admin = payload.config.routes.admin;

  return (
    <div className="fz-nav-foot">
      <Link href={`${admin}/collections/translations`} className="fz-health">
        <span className="fz-health__head">
          <span>{text.health}</span>
          <strong className={empty ? "is-warn" : undefined}>
            {empty ? text.missing(empty) : text.complete}
          </strong>
        </span>
        {LOCALES.map((locale) => (
          <span key={locale} className="fz-health__row">
            <span className="fz-health__code">{locale}</span>
            <span className="fz-health__bar">
              <span style={{ width: `${stats.coverage[locale]}%` }} />
            </span>
            <span className="fz-health__value">{stats.coverage[locale]}%</span>
          </span>
        ))}
      </Link>
      <PanelStylePicker
        label={text.style}
        language={i18n.language}
        initial={await currentStyle()}
      />
      <SiteLink language={i18n.language} />
    </div>
  );
}

async function currentStyle() {
  return toPanelStyle((await cookies()).get(PANEL_STYLE_COOKIE)?.value);
}

const site = {
  az: "Saytı aç",
  en: "Open the site",
  ru: "Открыть сайт",
} as const;

function SiteLink({ language }: { language: string }) {
  return (
    <a href="/" target="_blank" rel="noreferrer" className="fz-nav-site">
      <span className="fz-nav-site__dot" aria-hidden />
      <span>
        <strong>{site[language as keyof typeof site] ?? site.en}</strong>
        <small>faridzeynalov.com</small>
      </span>
      <span className="fz-nav-site__arrow" aria-hidden>
        ↗
      </span>
    </a>
  );
}
