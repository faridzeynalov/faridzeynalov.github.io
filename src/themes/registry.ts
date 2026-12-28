/**
 * The site's designs. One of them is live for every visitor, chosen in the admin panel under
 * Settings → Website Appearance. Only facts live here, so the admin, the server and the browser
 * can all import it; what each design renders is in themes/site-theme.ts.
 *
 * To add a design: add its id here, describe it below, and give site-theme.ts its module.
 */
export const THEME_IDS = ["luxury-editorial", "developer-experience"] as const;
export type ThemeId = (typeof THEME_IDS)[number];

/** Used until something is chosen, and whenever the choice can't be read. */
export const DEFAULT_THEME: ThemeId = "luxury-editorial";

export function isThemeId(value: unknown): value is ThemeId {
  return THEME_IDS.includes(value as ThemeId);
}

interface ThemeFacts {
  /** The colour browsers give their own bars. */
  color: string;
  /** Shown on the theme's card in the admin. */
  name: string;
  preview: string;
  description: { az: string; en: string; ru: string };
}

export const themeFacts: Record<ThemeId, ThemeFacts> = {
  "luxury-editorial": {
    color: "#090909",
    name: "Luxury Editorial",
    preview: "/themes/luxury-editorial.webp",
    description: {
      az: "Metal 3D elementləri və kinematoqrafik tipoqrafiyası olan premium minimalist dizayn.",
      en: "Premium minimalist editorial design with metallic 3D elements and cinematic typography.",
      ru: "Премиальный минималистичный дизайн с металлическими 3D-элементами и кинематографичной типографикой.",
    },
  },
  "developer-experience": {
    color: "#0b0d0e",
    name: "Developer Experience",
    preview: "/themes/developer-experience.webp",
    description: {
      az: "İnteraktiv 3D mühiti və koddan ilhamlanan hərəkəti olan futuristik developer dizaynı.",
      en: "Futuristic creative developer design with interactive 3D environments and advanced code-inspired motion.",
      ru: "Футуристичный дизайн разработчика с интерактивными 3D-средами и движением, вдохновлённым кодом.",
    },
  },
};
