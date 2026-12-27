import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getPageSwitches, getSeo, getSiteProfile } from "@/lib/cms";
import type { Locale } from "@/i18n/routing";
import { localizedAlternates, localizedPath } from "@/lib/i18n-metadata";
import { ThemedPage } from "@/themes/themed-page";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "Metadata" });
  // Set in the admin panel's SEO tab; the title there is used as is, without the name suffix.
  const seo = await getSeo(locale, "contact");
  return {
    title: seo.title ? { absolute: seo.title } : t("contactTitle"),
    description:
      seo.description ?? t("contactDescription", { name: (await getSiteProfile(locale)).name }),
    alternates: localizedAlternates(locale, "/contact"),
    openGraph: { url: localizedPath(locale, "/contact") },
  };
}

export default async function ContactPage({ params }: PageProps<"/[locale]/contact">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  // Switched off under "Səhifələr" in the admin panel.
  if (!(await getPageSwitches(locale)).pages.contact) notFound();
  return <ThemedPage page="Contact" locale={locale} />;
}
