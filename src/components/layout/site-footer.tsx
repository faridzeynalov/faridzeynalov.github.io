"use client";

import { useTranslations } from "next-intl";
import { LocalTime } from "@/components/layout/local-time";
import { SupportCoffee } from "@/components/layout/support-coffee";
import { useProfile } from "@/data/profile";
import { Link } from "@/i18n/navigation";
import { navItems } from "@/lib/site";
import { usePageEnabled } from "@/lib/site-overrides";

export function SiteFooter() {
  const t = useTranslations("Footer");
  const tn = useTranslations("Nav");
  const pageEnabled = usePageEnabled();
  const profile = useProfile();

  return (
    <footer className="site-footer print:hidden">
      <nav aria-label={tn("footer")}>
        <ul>
          {navItems
            .filter((item) => item.href !== "/" && pageEnabled(item.href))
            .map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{tn(item.key)}</Link>
              </li>
            ))}
          <li>
            <Link href="/portal">{t("portal")}</Link>
          </li>
        </ul>
      </nav>
      <ul>
        {profile.social.map((link) => (
          <li key={link.label}>
            <a
              href={link.href}
              {...(link.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
            >
              {t(link.label)}
            </a>
          </li>
        ))}
        <li>
          <SupportCoffee />
        </li>
      </ul>
      <p>
        {profile.location.split(",")[0]} <LocalTime />
        <br />© {new Date().getFullYear()} {profile.name}
      </p>
    </footer>
  );
}
