import { displayFontVariables } from "@/fonts/display";
import { geistVariables } from "@/fonts/geist";
import AboutPage from "@/themes/luxury-editorial/pages/about";
import ContactPage from "@/themes/luxury-editorial/pages/contact";
import CvPage from "@/themes/luxury-editorial/pages/cv";
import HomePage from "@/themes/luxury-editorial/pages/home";
import { NotFoundPage } from "@/themes/luxury-editorial/pages/not-found";
import PortfolioPage from "@/themes/luxury-editorial/pages/portfolio";
import ProjectPage from "@/themes/luxury-editorial/pages/project";
import ServicesPage from "@/themes/luxury-editorial/pages/services";
import { PortalFrame } from "@/themes/luxury-editorial/portal-frame";
import { Shell } from "@/themes/luxury-editorial/shell";
import type { SiteTheme } from "@/themes/types";

/** Near-black and warm white, large serif type, one metal sculpture. Styles: ./styles. */
export const luxuryEditorial: SiteTheme = {
  id: "luxury-editorial",
  className: `${displayFontVariables} ${geistVariables}`,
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
