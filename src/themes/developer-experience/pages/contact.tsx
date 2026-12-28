import { getTranslations } from "next-intl/server";
import { LocalTime } from "@/components/layout/local-time";
import { CopyButton } from "@/components/ui/copy-button";
import { getSiteOverrides, getSiteProfile } from "@/lib/cms";
import { cvHref } from "@/lib/site-overrides";
import { Session } from "@/themes/developer-experience/components/inner/session";
import { PageTitle } from "@/themes/developer-experience/components/page-title";
import { TitleMotion } from "@/themes/developer-experience/components/title-motion";
import { Choreography } from "@/themes/developer-experience/world/choreography";
import type { Cue } from "@/themes/developer-experience/world/world";
import type { ThemePageProps } from "@/themes/types";

/** A prompt, waiting; it signs off as the monogram. */
const cues: Cue[] = [
  {
    scene: "title",
    at: 0,
    form: "prompt",
    x: 0.22,
    y: 0.1,
    scale: 1.05,
    rx: 0.18,
    ry: -0.55,
    frame: 0.7,
    narrow: { x: 0.05, y: 0.17, scale: 0.95 },
  },
  {
    scene: "session",
    at: 0,
    form: "prompt",
    x: 0.36,
    y: -0.05,
    scale: 1.5,
    rx: 0.4,
    ry: 0.7,
    spread: 0.5,
    light: 0.3,
    narrow: { x: 0.1, light: 0.14 },
  },
  {
    scene: "direct",
    at: 0.2,
    form: "monogram",
    x: 0.24,
    y: 0.02,
    scale: 0.95,
    rx: 0.1,
    ry: 0.42,
    frame: 0.8,
    narrow: { x: 0, y: 0.26, scale: 0.7, light: 0.5 },
  },
  {
    scene: "direct",
    at: 1.4,
    form: "monogram",
    x: 0.24,
    y: 0.06,
    scale: 0.95,
    rx: 0.04,
    ry: -0.25,
    frame: 0.8,
    narrow: { x: 0, y: 0.28, scale: 0.7, light: 0.5 },
  },
];

export default async function ContactPage({ locale }: ThemePageProps) {
  const [t, tc, tf, profile, site] = await Promise.all([
    getTranslations("ContactPage"),
    getTranslations("Common"),
    getTranslations("Footer"),
    getSiteProfile(locale),
    getSiteOverrides(locale),
  ]);
  const web = profile.social.filter((link) => link.href.startsWith("http"));

  return (
    <>
      <Choreography cues={cues} />
      <TitleMotion way="split" />
      <PageTitle title={t("title")} note={t("description")}>
        <p className="dx-available">{t("available")}</p>
      </PageTitle>
      <section data-scene="session" className="dx-session-section">
        <Session email={profile.email} />
      </section>
      <section data-scene="direct" aria-label={t("getInTouch")} className="dx-direct">
        <dl>
          <div className="dx-direct-mail">
            <dt>{t("email")}</dt>
            <dd>
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
              <CopyButton value={profile.email} label={tc("copyEmail")} />
            </dd>
          </div>
          <div>
            <dt>{t("phone")}</dt>
            <dd>
              <a href={`tel:${profile.phoneHref}`}>{profile.phone}</a>
            </dd>
          </div>
          {web.map((link) => (
            <div key={link.label}>
              <dt>{tf(link.label)}</dt>
              <dd>
                <a href={link.href} target="_blank" rel="noreferrer">
                  {link.handle}
                </a>
              </dd>
            </div>
          ))}
          <div>
            <dt>{t("basedIn")}</dt>
            <dd>
              {profile.location}, <LocalTime /> GMT+4
            </dd>
          </div>
          <div>
            <dt>{t("cv")}</dt>
            <dd>
              <a href={cvHref(site)} download>
                {tc("downloadPdf")}
              </a>
            </dd>
          </div>
        </dl>
      </section>
    </>
  );
}
