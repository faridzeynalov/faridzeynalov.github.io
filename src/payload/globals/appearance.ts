import type { GlobalConfig } from "payload";
import { anyone, isAdmin } from "@/payload/access";
import { groups, l } from "@/payload/fields";
import { revalidateSite } from "@/payload/hooks/revalidate-site";
import { DEFAULT_THEME, isThemeId } from "@/themes/registry";

/**
 * Which of the site's designs every visitor sees (src/themes). The cards in
 * components/appearance.tsx preview a design and save the choice through Payload's own API, so the
 * rule below, admins only, is enforced on the server like everywhere else.
 */
export const Appearance: GlobalConfig = {
  slug: "appearance",
  label: l("Sayt görünüşü", "Website Appearance", "Внешний вид сайта"),
  admin: {
    group: groups.settings,
    description: l(
      "Saytın dizaynını seçin. Məzmun, layihələr və linklər hər iki dizaynda eynidir.",
      "Choose the website's design. Content, projects and links are the same in both.",
      "Выберите дизайн сайта. Контент, проекты и ссылки в обоих одинаковы.",
    ),
    components: {
      // Choosing is done on the cards, after a confirmation.
      elements: { SaveButton: "/payload/components/appearance#NoSaveButton" },
    },
  },
  access: { read: anyone, update: isAdmin },
  hooks: { afterChange: [revalidateSite] },
  fields: [
    {
      // Plain text, checked against the registry: adding a design needs no migration.
      name: "theme",
      label: l("Dizayn", "Theme", "Дизайн"),
      type: "text",
      required: true,
      defaultValue: DEFAULT_THEME,
      validate: (value: unknown) => isThemeId(value) || "Unknown theme",
      admin: {
        components: {
          Field: "/payload/components/appearance#ThemeCards",
        },
      },
    },
  ],
};
