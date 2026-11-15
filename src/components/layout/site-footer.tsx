import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { LocalTime } from "@/components/layout/local-time";
import { LogoMark } from "@/components/layout/logo";
import { useTranslations } from "next-intl";
import { useProfile } from "@/data/profile";
import { navItems } from "@/lib/site";
import { usePageEnabled } from "@/lib/site-overrides";

export function SiteFooter() {
  const pageEnabled = usePageEnabled();
  const t = useTranslations("Footer");
  const tn = useTranslations("Nav");
  const profile = useProfile();
  const city = profile.location.split(",")[0];
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-border print:hidden">
      <div className="container-page grid gap-12 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="space-y-4">
          <LogoMark />
          <p className="max-w-xs text-sm text-pretty text-fg-muted">
            {t("tagline", { role: profile.role, location: profile.location })}
          </p>
          <p className="inline-flex items-center gap-2 font-mono text-xs text-fg-subtle">
            <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden />
            {city} <LocalTime /> <span aria-hidden>·</span> GMT+4
          </p>
        </div>

        <nav aria-label={tn("footer")}>
          <p className="mb-4 font-mono text-xs text-fg-subtle uppercase">{t("pages")}</p>
          <ul className="space-y-2.5 text-sm">
            {navItems
              .filter((item) => pageEnabled(item.href))
              .map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-fg-muted transition-colors hover:text-fg">
                    {tn(item.key)}
                  </Link>
                </li>
              ))}
            <li>
              <Link href="/portal" className="text-fg-muted transition-colors hover:text-fg">
                {t("portal")}
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          <p className="mb-4 font-mono text-xs text-fg-subtle uppercase">{t("elsewhere")}</p>
          <ul className="space-y-2.5 text-sm">
            {profile.social.map((link) => {
              const external = link.href.startsWith("http");
              return (
                <li key={link.label}>
                  <a
                    href={link.href}
                    {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                    className="group inline-flex items-center gap-1 text-fg-muted transition-colors hover:text-fg"
                  >
                    {t(link.label)}
                    {external && (
                      <ArrowUpRight
                        className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden
                      />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="container-page flex flex-col gap-2 border-t border-border py-6 font-mono text-xs text-fg-subtle sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {year} {profile.name}
        </p>
        {/* <p>{t("builtWith")}</p> */}
      </div>

      {/* Oversized wordmark — a sign-off: outlined, solid and full-width in Classic, a JSX tag in the
          Developer style. */}
      <p
        aria-hidden
        className="pointer-events-none container-page -mb-[0.24em] text-[clamp(4rem,17vw,15rem)] leading-none font-semibold tracking-[-0.06em] whitespace-nowrap text-transparent select-none [-webkit-text-stroke:1px_var(--border-strong)] classic:text-[clamp(4rem,20.5vw,22rem)] classic:font-light classic:tracking-[-0.07em] classic:text-fg classic:[-webkit-text-stroke:0] dev:text-[clamp(2.5rem,11vw,10rem)] dev:tracking-[-0.04em] dev:before:content-['<'] dev:after:content-['_/>']"
      >
        {profile.name.split(" ")[1].toLowerCase()}
      </p>
    </footer>
  );
}
