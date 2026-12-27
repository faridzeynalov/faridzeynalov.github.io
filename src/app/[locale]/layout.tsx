import type { Metadata, Viewport } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { getSeo, getServicesContent, getSiteProfile } from "@/lib/cms";
import { LOCALE_STORAGE_KEY, routing, type Locale } from "@/i18n/routing";
import { localizedAlternates, localizedPath, ogLocale } from "@/lib/i18n-metadata";
import { basePath, siteUrl } from "@/lib/site";
import { jsonLd, siteStructuredData } from "@/lib/structured-data";
import { PreviewBar } from "@/themes/shared/preview-bar";
import { bootScript } from "@/themes/shared/boot";
import { ThemeProvider } from "@/themes/shared/theme-context";
import { getPreviewTheme, getThemeId } from "@/themes/active-theme";
import { themeFacts } from "@/themes/registry";
import { getSiteTheme } from "@/themes/site-theme";
import "../globals.css";

// English is served without a prefix by app/(default); only the other languages get /az, /ru.
export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales
    .filter((locale) => locale !== routing.defaultLocale)
    .map((locale) => ({ locale }));
}

/**
 * Unprefixed (English) pages send visitors who picked another language last time to the same
 * page in that language, before anything paints. Choosing English in the switcher saves "en".
 */
const savedLocaleRedirect = `(function(){try{var l=localStorage.getItem(${JSON.stringify(LOCALE_STORAGE_KEY)});if(!l||l===${JSON.stringify(routing.defaultLocale)}||${JSON.stringify(routing.locales)}.indexOf(l)<0)return;var base=${JSON.stringify(basePath)};var p=location.pathname.slice(base.length)||"/";location.replace(base+"/"+l+(p==="/"?"":p)+location.search+location.hash);}catch(e){}})();`;

/**
 * The home page's title, description and keywords, and the share image: from the admin panel's
 * SEO settings where filled in, otherwise the built-in "Metadata" messages.
 */
async function siteMeta(locale: Locale) {
  const [t, profile, seo] = await Promise.all([
    getTranslations({ locale, namespace: "Metadata" }),
    getSiteProfile(locale),
    getSeo(locale, "home"),
  ]);
  return {
    profile,
    title: seo.title ?? t("siteTitle", { name: profile.name, role: profile.role }),
    description:
      seo.description ??
      t("siteDescription", {
        name: profile.name,
        role: profile.role,
        location: profile.location,
        years: profile.yearsOfExperience,
        sites: profile.sitesShipped,
      }),
    // What people type when they look for someone to build a website, in this language.
    keywords: seo.keywords ?? t("keywords").split(", "),
    ogImage: seo.ogImage ?? { url: "/og.png", width: 1200, height: 630 },
    servicesName: t("servicesTitle"),
  };
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const { profile, title, description, keywords, ogImage } = await siteMeta(locale);

  return {
    // Includes the base path; Next.js joins it with the root-relative URLs used in page metadata.
    metadataBase: new URL(`${siteUrl}/`),
    title: { default: title, template: `%s · ${profile.name}` },
    description,
    applicationName: profile.name,
    authors: [{ name: profile.name }],
    creator: profile.name,
    keywords: [...keywords, profile.name],
    alternates: localizedAlternates(locale, "/"),
    openGraph: {
      type: "website",
      siteName: profile.name,
      title,
      description,
      url: localizedPath(locale, "/"),
      locale: ogLocale(locale),
      images: [{ ...ogImage, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [ogImage.url] },
  };
}

export async function generateViewport(): Promise<Viewport> {
  return { themeColor: themeFacts[await getThemeId()].color, colorScheme: "dark" };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  // Enables static rendering for this locale (no request-time data on GitHub Pages).
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Nav" });
  // Everything but the admin's long-form content, which only Server Components read.
  const { Content: _serverOnly, ...clientMessages } = await getMessages();
  const [{ profile, description, servicesName }, { services }, theme, preview] = await Promise.all([
    siteMeta(locale),
    getServicesContent(locale),
    getSiteTheme(),
    getPreviewTheme(),
  ]);
  const structuredData = siteStructuredData({
    locale,
    profile,
    description,
    servicesName,
    services,
    sameAs: profile.social.filter((link) => link.href.startsWith("http")).map((link) => link.href),
  });

  return (
    // data-scroll-behavior="smooth": CSS keeps smooth
    // scrolling for in-page links, but Next.js switches it off during route changes so a new
    // page always starts instantly at the top.
    <html
      lang={locale}
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      data-skin="classic"
      data-theme={theme.id}
      className={`dark ${theme.className}`}
    >
      <head>
        {locale === routing.defaultLocale && (
          <script dangerouslySetInnerHTML={{ __html: savedLocaleRedirect }} />
        )}
        <script dangerouslySetInnerHTML={{ __html: bootScript(theme.id) }} />
      </head>
      <body className="min-h-dvh">
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(structuredData)} />
        <NextIntlClientProvider messages={clientMessages}>
          <a
            href="#main"
            className="fixed top-3 left-3 z-[100] -translate-y-20 rounded-full bg-fg px-4 py-2 text-sm text-bg transition-transform focus:translate-y-0"
          >
            {t("skip")}
          </a>
          <ThemeProvider theme={theme.id}>
            <theme.Shell>{children}</theme.Shell>
          </ThemeProvider>
          {preview && <PreviewBar theme={preview} />}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
