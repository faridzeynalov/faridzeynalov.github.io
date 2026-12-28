import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getPageSwitches, getSeo } from "@/lib/cms";
import { localizedAlternates, localizedPath } from "@/lib/i18n-metadata";
import { ThemedPage } from "@/themes/themed-page";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/portfolio">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "Metadata" });
  // Set in the admin panel's SEO tab; the title there is used as is, without the name suffix.
  const seo = await getSeo(locale, "portfolio");
  return {
    title: seo.title ? { absolute: seo.title } : t("portfolioTitle"),
    description: seo.description ?? t("portfolioDescription"),
    alternates: localizedAlternates(locale, "/portfolio"),
    openGraph: { url: localizedPath(locale, "/portfolio") },
  };
}

export default async function PortfolioPage({ params }: PageProps<"/[locale]/portfolio">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  // Switched off under "Səhifələr" in the admin panel.
  if (!(await getPageSwitches(locale)).pages.portfolio) notFound();
  return <ThemedPage page="Portfolio" locale={locale} />;
}
