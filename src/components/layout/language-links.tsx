"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";
import { usePathname } from "@/i18n/navigation";
import { LOCALE_STORAGE_KEY, localeNames, routing, type Locale } from "@/i18n/routing";
import { useAppLocale } from "@/i18n/use-app-locale";
import { localizedPath } from "@/lib/i18n-metadata";

function remember(locale: Locale) {
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Storage may be blocked; the URL still carries the language.
  }
}

/** The same page in the site's other languages; the choice is remembered. */
export function LanguageLinks() {
  const t = useTranslations("Nav");
  const locale = useAppLocale();
  const pathname = usePathname();
  return (
    <ul className="languages" aria-label={t("language")}>
      {routing.locales.map((option) => (
        <li key={option}>
          {option === locale ? (
            <span aria-current="true">
              <span className="sr-only">{localeNames[option].native}</span>
              <span aria-hidden>{localeNames[option].short}</span>
            </span>
          ) : (
            // The clean URL (English unprefixed); next-intl's locale switch would link /en/….
            <Link
              href={localizedPath(option, pathname)}
              hrefLang={option}
              lang={option}
              onClick={() => remember(option)}
              aria-label={t("switchLanguage", { language: localeNames[option].native })}
            >
              {localeNames[option].short}
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}
