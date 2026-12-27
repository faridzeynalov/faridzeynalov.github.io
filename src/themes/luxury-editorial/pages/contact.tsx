import { ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { MessageComposer } from "@/components/contact/message-composer";
import { LocalTime } from "@/components/layout/local-time";
import { PageHeader } from "@/themes/luxury-editorial/components/layout/page-header";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import { CopyButton } from "@/components/ui/copy-button";
import { getSiteOverrides, getSiteProfile } from "@/lib/cms";
import { cvHref } from "@/lib/site-overrides";
import type { ThemePageProps } from "@/themes/types";

export default async function ContactPage({ locale }: ThemePageProps) {
  // The CV uploaded in the admin's "Sayt ayarları", or the one in public/.
  const cvUrl = cvHref(await getSiteOverrides(locale));
  const t = await getTranslations("ContactPage");
  const tc = await getTranslations("Common");
  const profile = await getSiteProfile(locale);
  const linkedIn = profile.social.find((link) => link.label === "LinkedIn");

  return (
    <>
      <PageHeader
        eyebrow={t("eyebrow")}
        title={t("title")}
        accent={t("accent")}
        description={t("description")}
      >
        <p className="mt-8 text-fg">{t("available")}</p>
      </PageHeader>

      <section aria-label={t("getInTouch")} className="py-20 md:py-28">
        <div className="container-page grid gap-10 lg:grid-cols-12 lg:gap-14">
          <Reveal className="lg:col-span-7">
            <MessageComposer email={profile.email} />
          </Reveal>

          <div className="lg:col-span-5">
            <Stagger as="ul" className="space-y-3" stagger={0.08}>
              <StaggerItem as="li">
                <div className="group flex items-center justify-between gap-4 border-b border-border py-5 transition-colors hover:border-border-strong">
                  <a href={`mailto:${profile.email}`} className="flex min-w-0 items-center gap-4">
                    <span className="min-w-0">
                      <span className="block text-sm text-fg-subtle">{t("email")}</span>
                      <span className="block truncate text-lg text-fg">{profile.email}</span>
                    </span>
                  </a>
                  <CopyButton value={profile.email} label={tc("copyEmail")} />
                </div>
              </StaggerItem>
              <StaggerItem as="li">
                <ContactRow
                  href={`tel:${profile.phoneHref}`}
                  label={t("phone")}
                  value={profile.phone}
                />
              </StaggerItem>
              {linkedIn && (
                <StaggerItem as="li">
                  <ContactRow
                    href={linkedIn.href}
                    label={t("linkedin")}
                    value={linkedIn.handle}
                    external
                  />
                </StaggerItem>
              )}
              <StaggerItem as="li">
                <div className="flex items-center gap-4 border-b border-border py-5 transition-colors hover:border-border-strong">
                  <span>
                    <span className="block text-sm text-fg-subtle">{t("basedIn")}</span>
                    <span className="block text-lg text-fg">
                      {profile.location} · <LocalTime className="font-mono text-fg-muted" /> GMT+4
                    </span>
                  </span>
                </div>
              </StaggerItem>
              <StaggerItem as="li">
                <ContactRow href={cvUrl} label={t("cv")} value={tc("downloadPdf")} download />
              </StaggerItem>
            </Stagger>
          </div>
        </div>
      </section>
    </>
  );
}

function ContactRow({
  href,
  label,
  value,
  external = false,
  download = false,
}: {
  href: string;
  label: string;
  value: string;
  external?: boolean;
  download?: boolean;
}) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      {...(download ? { download: true } : {})}
      className="group flex items-center gap-4 border-b border-border py-5 transition-colors hover:border-border-strong"
    >
      <span className="min-w-0">
        <span className="block text-sm text-fg-subtle">{label}</span>
        <span className="block truncate text-lg text-fg">{value}</span>
      </span>
      <ArrowUpRight
        className="ml-auto size-4 text-fg-subtle transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
        aria-hidden
      />
    </a>
  );
}
