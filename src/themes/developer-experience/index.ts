import { fontVariables } from "@/themes/developer-experience/fonts";
import AboutPage from "@/themes/developer-experience/pages/about";
import ContactPage from "@/themes/developer-experience/pages/contact";
import CvPage from "@/themes/developer-experience/pages/cv";
import HomePage from "@/themes/developer-experience/pages/home";
import { NotFoundPage } from "@/themes/developer-experience/pages/not-found";
import PortfolioPage from "@/themes/developer-experience/pages/portfolio";
import ProjectPage from "@/themes/developer-experience/pages/project";
import ServicesPage from "@/themes/developer-experience/pages/services";
import { PortalFrame } from "@/themes/developer-experience/portal-frame";
import { Shell } from "@/themes/developer-experience/shell";
import type { SiteTheme } from "@/themes/types";

/** Graphite and one lime, monospace, and an object made of the site's own code. */
export const developerExperience: SiteTheme = {
  id: "developer-experience",
  className: fontVariables,
  Shell,
  pages: {
    Home: HomePage,
    Portfolio: PortfolioPage,
    Project: ProjectPage,
    Services: ServicesPage,
    Cv: CvPage,
    About: AboutPage,
    Contact: ContactPage,
  },
  PortalFrame,
  NotFound: NotFoundPage,
};
