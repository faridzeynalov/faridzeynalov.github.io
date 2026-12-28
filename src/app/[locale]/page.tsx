import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { localizedAlternates } from "@/lib/i18n-metadata";
import { ThemedPage } from "@/themes/themed-page";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  return { alternates: localizedAlternates(locale, "/") };
}

/** No photographs or screenshots here, in either theme: those are on /portfolio/…. */
export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  return <ThemedPage page="Home" locale={locale} />;
}
