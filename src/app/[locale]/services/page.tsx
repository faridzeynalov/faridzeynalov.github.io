import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getPageSwitches, getSeo } from "@/lib/cms";
import { localizedAlternates, localizedPath } from "@/lib/i18n-metadata";
import { ThemedPage } from "@/themes/themed-page";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/services">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "Metadata" });
  // Set in the admin panel's SEO tab; the title there is used as is, without the name suffix.
  const seo = await getSeo(locale, "services");
  return {
    title: seo.title ? { absolute: seo.title } : t("servicesTitle"),
    description: seo.description ?? t("servicesDescription"),
    alternates: localizedAlternates(locale, "/services"),
    openGraph: { url: localizedPath(locale, "/services") },
  };
}

export default async function ServicesPage({ params }: PageProps<"/[locale]/services">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  // Switched off under "Səhifələr" in the admin panel.
  if (!(await getPageSwitches(locale)).pages.services) notFound();
  return <ThemedPage page="Services" locale={locale} />;
}
