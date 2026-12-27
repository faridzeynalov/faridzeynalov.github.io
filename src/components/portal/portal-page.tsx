import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PortalSessionMark } from "@/components/layout/portal-menu";
import type { Locale } from "@/i18n/routing";
import { ThemeGuard } from "@/themes/shared/theme-context";
import { getSiteTheme } from "@/themes/site-theme";
import type { PortalFrameProps } from "@/themes/types";

/** Portal pages are private: kept out of search engines, under one title. */
export async function portalMetadata(locale: Locale): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "Portal" });
  return { title: t("metaTitle"), robots: { index: false, follow: false } };
}

/**
 * The portal's page frame, in the current design. On signed-in pages, `client` (their first name)
 * also marks the session for the site header.
 */
export async function PortalPage({ client, ...frame }: { client?: string } & PortalFrameProps) {
  const { id, PortalFrame } = await getSiteTheme();
  return (
    <>
      <ThemeGuard theme={id} />
      {client && <PortalSessionMark name={client} />}
      <PortalFrame {...frame} />
    </>
  );
}
