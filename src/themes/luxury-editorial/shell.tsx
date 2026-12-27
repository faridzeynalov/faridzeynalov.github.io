import type { ReactNode } from "react";
import { MotionProvider } from "@/components/motion/motion-provider";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { Loader } from "@/themes/luxury-editorial/components/layout/loader";
import { Cursor } from "@/themes/luxury-editorial/components/layout/cursor";
import { RouteVeil } from "@/themes/luxury-editorial/components/layout/route-veil";
import { SiteFooter } from "@/themes/luxury-editorial/components/layout/site-footer";
import { SiteHeader } from "@/themes/luxury-editorial/components/layout/site-header";

export function Shell({ children }: { children: ReactNode }) {
  return (
    <MotionProvider>
      <Loader />
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
      <SmoothScroll />
      <RouteVeil />
      <Cursor />
    </MotionProvider>
  );
}
