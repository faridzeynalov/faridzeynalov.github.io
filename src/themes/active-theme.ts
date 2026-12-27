import { unstable_cache } from "next/cache";
import { cookies, draftMode } from "next/headers";
import { cache } from "react";
import { CMS_TAG } from "@/payload/hooks/revalidate-site";
import { DEFAULT_THEME, isThemeId, type ThemeId } from "@/themes/registry";

/** Which design an administrator is looking at; only read while Next.js draft mode is on. */
export const PREVIEW_COOKIE = "fz-theme-preview";

/** Postgres: the table isn't there yet (the migration has not run on this database). */
function isMissingTable(error: unknown): boolean {
  for (let e = error as { code?: string; cause?: unknown } | undefined; e; e = e.cause as typeof e)
    if (e.code === "42P01") return true;
  return false;
}

/**
 * The saved choice, read once and kept until something is saved in the admin. Its own query and
 * cache entry, apart from the site's content, so neither can take the other down; a failed read
 * throws, so that it is never what gets cached.
 */
const loadSavedTheme = unstable_cache(
  async (): Promise<ThemeId> => {
    if (!process.env.DATABASE_URL) return DEFAULT_THEME;
    const [{ getPayload }, { default: config }] = await Promise.all([
      import("payload"),
      import("@payload-config"),
    ]);
    const payload = await getPayload({ config });
    try {
      const { theme } = await payload.findGlobal({ slug: "appearance", depth: 0 });
      return isThemeId(theme) ? theme : DEFAULT_THEME;
    } catch (error) {
      if (isMissingTable(error)) return DEFAULT_THEME;
      throw error;
    }
  },
  ["active-theme", "1"],
  { tags: [CMS_TAG] },
);

/** The design every visitor gets. */
export const getActiveTheme = cache(async (): Promise<ThemeId> => {
  try {
    return await loadSavedTheme();
  } catch (error) {
    console.error("Active theme unavailable, using the default one:", error);
    return DEFAULT_THEME;
  }
});

/**
 * An administrator's private preview, or null. Draft mode's cookie carries a secret that only
 * /api/theme-preview hands out, after checking who is asking; without it the second cookie means
 * nothing. Prerendering has no draft mode, so pages stay static for everyone else.
 */
export const getPreviewTheme = cache(async (): Promise<ThemeId | null> => {
  if (!(await draftMode()).isEnabled) return null;
  const theme = (await cookies()).get(PREVIEW_COOKIE)?.value;
  return isThemeId(theme) ? theme : null;
});

/** The design to render this request in. */
export async function getThemeId(): Promise<ThemeId> {
  return (await getPreviewTheme()) ?? (await getActiveTheme());
}
