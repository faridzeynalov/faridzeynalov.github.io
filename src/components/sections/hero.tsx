import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Magnetic } from "@/components/motion/magnetic";
import { HeroIntro } from "@/components/sections/hero-intro";
import { useProfile } from "@/data/profile";
import { Link } from "@/i18n/navigation";
import type { Project } from "@/types/project";

// The projects aren't shown here any more (the work index follows right below); kept in the
// signature so the page's call stays the same.
export function Hero(_props: { projects: Project[] }) {
  const t = useTranslations("Hero");
  const profile = useProfile();

  return (
    <section aria-labelledby="hero-title" className="relative pt-24 pb-16 md:pt-28 md:pb-20">
      <div className="container-page">
        <HeroIntro
          name={profile.name}
          city={profile.location.split(",")[0]}
          badge={t("badge")}
          jobTitle={t("jobTitle")}
          tagline={t("tagline")}
          intro={t("intro", { years: profile.yearsOfExperience, sites: profile.sitesShipped })}
          actions={
            <>
              <Magnetic>
                <Link
                  href="/portfolio"
                  className="group inline-flex items-center gap-3 rounded-pill bg-fg py-3.5 pr-4 pl-6 text-[15px] font-medium text-bg transition-colors hover:bg-accent hover:text-accent-fg"
                >
                  {t("viewWork")}
                  <span className="grid size-7 place-items-center rounded-full bg-bg/15 transition-transform duration-500 ease-out-expo group-hover:rotate-[-45deg]">
                    <ArrowDownRight className="size-4" aria-hidden />
                  </span>
                </Link>
              </Magnetic>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 link-line text-[15px]"
              >
                {t("contactMe")}
                <ArrowUpRight className="size-4" aria-hidden />
              </Link>
            </>
          }
        />
      </div>
    </section>
  );
}
