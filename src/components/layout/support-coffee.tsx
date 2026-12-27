"use client";

import { useTranslations } from "next-intl";
import { useSiteOverrides } from "@/lib/site-overrides";

const KOFE_URL = "https://kofe.al/@faridzeynalov";

/** "Buy me a coffee": the link from the admin's "Sayt ayarları", or the built-in one. */
export function SupportCoffee() {
  const t = useTranslations("Support");
  return (
    <a href={useSiteOverrides().kofeUrl ?? KOFE_URL} target="_blank" rel="noreferrer">
      {t("open")}
    </a>
  );
}
