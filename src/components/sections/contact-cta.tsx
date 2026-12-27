import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { useProfile } from "@/data/profile";

/** The last line of the inner pages: a sentence, and the address. */
export function ContactCta({ title }: { title?: ReactNode }) {
  const t = useTranslations("ContactCta");
  const profile = useProfile();
  return (
    <section className="closing" aria-labelledby="cta-title">
      <h2 id="cta-title">
        {title ?? (
          <>
            {t("title")} <em className="accent-text">{t("accent")}</em>
          </>
        )}
      </h2>
      <a href={`mailto:${profile.email}`} className="text-link text-xl md:text-2xl">
        {profile.email}
      </a>
    </section>
  );
}
