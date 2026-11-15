import { ArrowUpRight, Mail, Phone } from "lucide-react";
import { OperaGame } from "@/components/chess/opera-game";
import { TacticsBoard } from "@/components/football/tactics-board";
import { Reveal } from "@/components/motion/reveal";
import { Accent, SectionEyebrow } from "@/components/sections/section-heading";
import { CopyButton } from "@/components/ui/copy-button";
import { buttonVariants } from "@/components/ui/button";
import { useTranslations } from "next-intl";
import { useProfile } from "@/data/profile";
import { cn } from "@/lib/utils";

interface ContactCtaProps {
  /** Compact variant for project pages. */
  compact?: boolean;
  title?: React.ReactNode;
}

export function ContactCta({ compact = false, title }: ContactCtaProps) {
  const t = useTranslations("ContactCta");
  const tc = useTranslations("Common");
  const profile = useProfile();
  const linkedIn = profile.social.find((link) => link.label === "LinkedIn");
  return (
    <section
      id={compact ? undefined : "contact"}
      aria-labelledby={compact ? "cta-title" : "contact-title"}
      className={cn(compact ? "py-20" : "py-24 md:py-32")}
    >
      <div className="container-page">
        <Reveal
          file="contact.sh"
          className="relative overflow-hidden rounded-[2rem] border border-border bg-bg-elevated px-6 py-14 sm:px-12 md:py-20 classic:rounded-none classic:border-x-0 classic:border-b-0 classic:bg-transparent classic:px-0 classic:pt-12 classic:pb-0 sm:classic:px-0 md:classic:pt-16 md:classic:pb-0 dev:rounded-3xl"
        >
          {/* Backdrop */}
          <div className="pointer-events-none absolute inset-0 classic:hidden" aria-hidden>
            <div className="absolute inset-0 bg-grid mask-radial opacity-80" />
            <div className="absolute -bottom-64 left-1/2 h-[35rem] w-[64rem] -translate-x-1/2 [--glow-strength:15%] glow" />
          </div>

          {/* Classic: left-aligned, the title as large as a heading can be and the address itself
              as the link. */}
          <div className="relative mx-auto max-w-3xl text-center classic:max-w-none classic:text-left">
            {!compact && (
              <SectionEyebrow
                index="08"
                className="mx-auto mb-6 justify-center classic:mx-0 classic:justify-start"
              >
                {t("eyebrow")}
              </SectionEyebrow>
            )}
            <h2
              id={compact ? "cta-title" : "contact-title"}
              className="text-[clamp(2.1rem,5.5vw,4rem)] leading-[1.02] font-semibold tracking-[-0.04em] text-balance classic:max-w-6xl classic:text-[clamp(2.8rem,8.5vw,8.5rem)] classic:leading-[0.92] classic:font-light classic:tracking-[-0.055em] dev:text-[clamp(1.8rem,4.4vw,3.2rem)] dev:leading-[1.12] pixel:text-[calc(var(--pixel-scale)*clamp(1.2rem,3vw,2.2rem))] pixel:leading-[1.45]"
            >
              {title ?? (
                <>
                  {t("title")} <Accent>{t("accent")}</Accent>
                </>
              )}
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-base text-pretty text-fg-muted md:text-lg classic:mx-0 classic:mt-8">
              {t("text")}
            </p>

            <div className="mt-10 hidden items-center gap-4 classic:flex">
              <a
                href={`mailto:${profile.email}`}
                className="group inline-flex min-w-0 items-center gap-3 text-[clamp(1.6rem,4.6vw,4.25rem)] leading-none font-light tracking-[-0.045em] transition-colors hover:text-accent"
              >
                <span className="truncate link-line">{profile.email}</span>
                <ArrowUpRight
                  className="size-[0.7em] shrink-0 transition-transform duration-500 ease-out-expo group-hover:translate-x-1 group-hover:-translate-y-1"
                  aria-hidden
                />
              </a>
              <CopyButton value={profile.email} label={tc("copyEmail")} />
            </div>

            <div className="mt-10 inline-flex max-w-full items-center gap-2 rounded-pill border border-border-strong bg-bg/85 p-1.5 pl-5 classic:hidden">
              <a
                href={`mailto:${profile.email}`}
                className="truncate font-mono text-sm text-fg transition-colors hover:text-accent sm:text-base"
              >
                {profile.email}
              </a>
              <CopyButton value={profile.email} label={tc("copyEmail")} />
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 classic:mt-10 classic:justify-start">
              <a href={`mailto:${profile.email}`} className={buttonVariants({ size: "lg" })}>
                <Mail aria-hidden />
                {t("emailMe")}
              </a>
              {linkedIn && (
                <a
                  href={linkedIn.href}
                  target="_blank"
                  rel="noreferrer"
                  className={buttonVariants({ variant: "secondary", size: "lg" })}
                >
                  LinkedIn
                  <ArrowUpRight aria-hidden />
                </a>
              )}
              <a
                href={`tel:${profile.phoneHref}`}
                className={buttonVariants({ variant: "ghost", size: "lg" })}
              >
                <Phone aria-hidden />
                {profile.phone}
              </a>
            </div>

            {/* Chess style only: "your move", under a board replaying a famous game. */}
            {!compact && <OperaGame className="mt-16" />}
            {/* Football style: a team move, played out on a tactics board. */}
            {!compact && <TacticsBoard className="mt-16" />}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
