"use client";

import { useEffect, useRef, useState } from "react";
import { LOGO_PATH, LOGO_VIEWBOX } from "@/components/layout/logo-path";
import { gsap, MOTION } from "@/lib/gsap";
import { finishBoot, fontsReady, isBooting, pageLoaded, trackBoot } from "@/themes/shared/boot";

/** The home page's sculpture has drawn its first frame; other pages have none to wait for. */
function sculptureReady() {
  return new Promise<void>((resolve) => {
    const home = document.querySelector<HTMLElement>(".home");
    if (!home || home.dataset.loaded) return resolve();
    const watch = new MutationObserver(() => {
      if (!home.dataset.loaded) return;
      watch.disconnect();
      resolve();
    });
    watch.observe(home, { attributes: true, attributeFilter: ["data-loaded"] });
  });
}

/**
 * The first visit: the monogram fills with light like metal catching a lamp, a serif numeral
 * counts what has really loaded, and the dark sheet lifts.
 */
export function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const [over, setOver] = useState(false);

  useEffect(() => {
    if (!isBooting()) return;
    const element = root.current!;
    const number = element.querySelector<HTMLElement>("[data-count]")!;
    const moving = window.matchMedia(MOTION).matches;
    const shown = { share: 0 };
    const draw = () => {
      number.textContent = String(Math.floor(shown.share * 100));
      element.style.setProperty("--loaded", String(shown.share));
    };
    const leave = () => {
      finishBoot("luxury-editorial");
      gsap.to(element, {
        ...(moving ? { clipPath: "inset(0% 0% 100% 0%)" } : { opacity: 0 }),
        duration: moving ? 1.1 : 0.2,
        ease: "drape",
        onComplete: () => setOver(true),
      });
    };
    const stop = trackBoot(
      [
        { weight: 0.3, done: fontsReady() },
        { weight: 0.3, done: pageLoaded() },
        { weight: 0.4, done: sculptureReady() },
      ],
      (share, timedOut) => {
        gsap.to(shown, {
          share,
          duration: moving ? 0.8 : 0,
          ease: "power2.out",
          overwrite: true,
          onUpdate: draw,
          onComplete: share === 1 ? leave : undefined,
        });
        if (timedOut) shown.share = Math.max(shown.share, 0.9);
      },
    );
    return () => {
      stop();
      gsap.killTweensOf(shown);
    };
  }, []);

  if (over) return null;
  return (
    <div ref={root} className="lux-loader" role="status" aria-label="Loading">
      <svg viewBox={LOGO_VIEWBOX} aria-hidden>
        <defs>
          <linearGradient id="lux-metal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#6d6a65" />
            <stop offset="0.35" stopColor="#f1efea" />
            <stop offset="0.5" stopColor="#8d8a85" />
            <stop offset="0.72" stopColor="#fffdf8" />
            <stop offset="1" stopColor="#77736d" />
          </linearGradient>
        </defs>
        <path d={LOGO_PATH} className="lux-loader-ghost" />
        <path d={LOGO_PATH} className="lux-loader-metal" fill="url(#lux-metal)" />
      </svg>
      <p aria-hidden>
        <span data-count>0</span>
      </p>
      <i aria-hidden />
    </div>
  );
}
