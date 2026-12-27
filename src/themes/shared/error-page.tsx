"use client";

import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { useThemeId } from "@/themes/shared/theme-context";

/** Something failed while rendering a page: said in the current design, inside its frame. */
export function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  const t = useTranslations("Error");
  const developer = useThemeId() === "developer-experience";
  useEffect(() => console.error(error), [error]);

  return developer ? (
    <div className="dx-error" role="alert">
      <p className="dx-code">
        <span data-kind="keyword">throw</span> <span data-kind="keyword">new</span>{" "}
        <span data-kind="call">Error</span>()
      </p>
      <h1>{t("title")}</h1>
      <p>{t("text")}</p>
      <button type="button" onClick={retry} className="dx-go">
        {t("retry")}
      </button>
    </div>
  ) : (
    <div className="container-page flex min-h-dvh flex-col justify-end pt-32 pb-16" role="alert">
      <h1 className="text-[clamp(3rem,11vw,11rem)] leading-[0.9]">{t("title")}</h1>
      <p className="mt-8 max-w-md text-lg text-fg-muted">{t("text")}</p>
      <button type="button" onClick={retry} className="text-link mt-6 self-start">
        {t("retry")}
      </button>
    </div>
  );
}
