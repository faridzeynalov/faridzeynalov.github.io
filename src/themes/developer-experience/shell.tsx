import { getLocale } from "next-intl/server";
import type { ReactNode } from "react";
import { MotionProvider } from "@/components/motion/motion-provider";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import type { Locale } from "@/i18n/routing";
import { getProjects } from "@/lib/cms";
import { Footer } from "@/themes/developer-experience/components/footer";
import { Loader } from "@/themes/developer-experience/components/loader";
import { TopBar } from "@/themes/developer-experience/components/top-bar";
import { Transit } from "@/themes/developer-experience/components/transit";
import { World } from "@/themes/developer-experience/world/stage";
import "./styles/theme.css";

export async function Shell({ children }: { children: ReactNode }) {
  const projects = (await getProjects((await getLocale()) as Locale)).map(
    ({ slug, name, domain }) => ({ slug, name, domain }),
  );
  return (
    <MotionProvider>
      <Loader />
      <div className="dx-ground" aria-hidden />
      <World />
      <TopBar projects={projects} />
      <main id="main" className="dx-main">
        {children}
      </main>
      <Footer />
      <SmoothScroll />
      <Transit />
    </MotionProvider>
  );
}
