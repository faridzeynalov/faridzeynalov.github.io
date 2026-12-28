import type { ComponentType, ReactNode } from "react";
import type { Locale } from "@/i18n/routing";
import type { ThemeId } from "@/themes/registry";

export interface ThemePageProps {
  locale: Locale;
}

export interface ProjectPageProps extends ThemePageProps {
  slug: string;
}

/** The heading and frame around the client portal's pages; the portal itself is shared. */
export interface PortalFrameProps {
  eyebrow: string;
  title: string;
  accent?: string;
  description?: string;
  aside?: ReactNode;
  children: ReactNode;
}

export interface ThemePages {
  Home: ComponentType<ThemePageProps>;
  Portfolio: ComponentType<ThemePageProps>;
  Project: ComponentType<ProjectPageProps>;
  Services: ComponentType<ThemePageProps>;
  Cv: ComponentType<ThemePageProps>;
  About: ComponentType<ThemePageProps>;
  Contact: ComponentType<ThemePageProps>;
}

/**
 * Everything a design brings. Routes, content, SEO, the client portal's logic and the admin are
 * shared; layout, type, motion, navigation, loading and page transitions are not.
 */
export interface SiteTheme {
  id: ThemeId;
  /** Classes on <html>: the design's fonts. */
  className: string;
  /** Header, footer, loading screen and page transitions around every page. */
  Shell: ComponentType<{ children: ReactNode }>;
  pages: ThemePages;
  PortalFrame: ComponentType<PortalFrameProps>;
  /** The 404 page's content (outside the shell: it has no language). */
  NotFound: ComponentType;
}
