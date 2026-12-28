"use client";

import { useTranslations } from "next-intl";
import { SupportCoffee } from "@/components/layout/support-coffee";
import { useProfile } from "@/data/profile";
import { Link } from "@/i18n/navigation";
import { navItems } from "@/lib/site";
import { cvHref, usePageEnabled, useSiteOverrides } from "@/lib/site-overrides";

/** Closes every page like the end of a file: what it exports, and who signed it. */
export function Footer() {
  const t = useTranslations("Footer");
  const tn = useTranslations("Nav");
  const tc = useTranslations("Common");
  const pageEnabled = usePageEnabled();
  const profile = useProfile();
  const cv = cvHref(useSiteOverrides());

  return (
    <footer className="dx-foot print:hidden">
      <div>
        <h2>{t("pages")}</h2>
        <nav aria-label={tn("footer")}>
          <ul>
            {navItems
              .filter((item) => pageEnabled(item.href))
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
      </div>
      <div>
        <h2>{t("elsewhere")}</h2>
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
            <a href={cv} download>
              {tc("downloadCv")}
            </a>
          </li>
          <li>
            <SupportCoffee />
          </li>
        </ul>
      </div>
      <p className="dx-foot-sign">
        <span>{profile.name}</span>
        <small>
          © {new Date().getFullYear()}, {profile.location}
        </small>
      </p>
    </footer>
  );
}
