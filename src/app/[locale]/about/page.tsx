import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getPageSwitches, getSeo, getSiteProfile } from "@/lib/cms";
import type { Locale } from "@/i18n/routing";
import { localizedAlternates, localizedPath } from "@/lib/i18n-metadata";
import { ThemedPage } from "@/themes/themed-page";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/about">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "Metadata" });
  // Set in the admin panel's SEO tab; the title there is used as is, without the name suffix.
  const seo = await getSeo(locale, "about");
  const profile = await getSiteProfile(locale);
  return {
    title: seo.title ? { absolute: seo.title } : t("aboutTitle"),
    description:
      seo.description ??
      t("aboutDescription", {
        name: profile.name,
        role: profile.role,
        location: profile.location,
      }),
    alternates: localizedAlternates(locale, "/about"),
    openGraph: { url: localizedPath(locale, "/about") },
  };
}

export default async function AboutPage({ params }: PageProps<"/[locale]/about">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  // Switched off under "Səhifələr" in the admin panel.
  if (!(await getPageSwitches(locale)).pages.about) notFound();
  return <ThemedPage page="About" locale={locale} />;
}
