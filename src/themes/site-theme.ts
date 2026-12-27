import { getThemeId } from "@/themes/active-theme";
import { developerExperience } from "@/themes/developer-experience";
import { luxuryEditorial } from "@/themes/luxury-editorial";
import type { ThemeId } from "@/themes/registry";
import type { SiteTheme } from "@/themes/types";

const themes: Record<ThemeId, SiteTheme> = {
  "luxury-editorial": luxuryEditorial,
  "developer-experience": developerExperience,
};

/** The design to render this request in: the live one, or an administrator's preview. */
export async function getSiteTheme(): Promise<SiteTheme> {
  return themes[await getThemeId()];
}
