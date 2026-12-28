"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { LOGO_PATH, LOGO_VIEWBOX } from "@/components/layout/logo-path";
import { gsap, MOTION } from "@/lib/gsap";
import { worldReady } from "@/themes/developer-experience/world/stage";
import { finishBoot, fontsReady, isBooting, pageLoaded, trackBoot } from "@/themes/shared/boot";

const COLUMNS = 24;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * The first visit. The monogram is drawn as a technical outline and filled column by column by
 * what has really loaded; each line below it is a piece of real work, ticked when it is done.
 */
export function Loader() {
  const t = useTranslations("Dx");
  const root = useRef<HTMLDivElement>(null);
  const [over, setOver] = useState(false);
  const steps = [t("loadType"), t("loadPage"), t("loadObject")];

  useEffect(() => {
    if (!isBooting()) return;
    const element = root.current!;
    const count = element.querySelector<HTMLElement>("[data-count]")!;
    const lines = gsap.utils.toArray<HTMLElement>("[data-step]", element);
    const bars = gsap.utils.toArray<SVGRectElement>(".dx-loader-bars rect", element);
    const animated = window.matchMedia(MOTION).matches;
    const tick = (index: number) => () => void (lines[index].dataset.done = "");
    const work = [fontsReady(), pageLoaded(), worldReady];
    work.forEach((done, index) => void done.then(tick(index)));

    const shown = { share: 0 };
    const draw = () => {
      count.textContent = String(Math.floor(shown.share * 100)).padStart(3, "0");
      bars.forEach((bar, index) => {
        const fill = gsap.utils.clamp(0, 1, shown.share * COLUMNS - index);
        bar.setAttribute("transform", `scale(1 ${fill})`);
      });
    };
    const leave = () => {
      element.dataset.welcome = "";
      const out = gsap.timeline({ delay: animated ? 0.35 : 0, onComplete: () => setOver(true) });
      if (!animated) {
        out
          .add(() => finishBoot("developer-experience"))
          .to(element, { opacity: 0, duration: 0.2 });
        return;
      }
      out
        .to(".dx-loader-mark", { scale: 0.82, opacity: 0, duration: 0.4, ease: "power3.in" }, 0)
        .to(".dx-loader-text", { opacity: 0, duration: 0.2 }, 0.1)
        .add(() => finishBoot("developer-experience"), 0.38)
        .set(element, { background: "transparent" }, 0.4)
        .to(
          ".dx-loader-slats i",
          {
            scaleY: 0,
            duration: 0.75,
            ease: "expo.inOut",
            stagger: { each: 0.035, from: "center" },
          },
          0.4,
        );
    };
    const stop = trackBoot(
      [
        { weight: 0.25, done: work[0] },
        { weight: 0.3, done: work[1] },
        // The outline gets a moment to be seen, however quick the connection.
        { weight: 0.45, done: Promise.all([work[2], wait(animated ? 700 : 0)]) },
      ],
      (share) => {
        gsap.to(shown, {
          share,
          duration: animated ? 0.6 : 0,
          ease: "power2.out",
          overwrite: true,
          onUpdate: draw,
          onComplete: share === 1 ? leave : undefined,
        });
      },
    );
    return () => {
      stop();
      gsap.killTweensOf(shown);
    };
  }, []);

  if (over) return null;
  const [, , width, height] = LOGO_VIEWBOX.split(" ").map(Number);
  return (
    <div ref={root} className="dx-loader" role="status" aria-label={t("loading")}>
      <div className="dx-loader-slats" aria-hidden>
        {Array.from({ length: 8 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
      <svg className="dx-loader-mark" viewBox={LOGO_VIEWBOX} aria-hidden>
        <clipPath id="dx-mark">
          <path d={LOGO_PATH} />
        </clipPath>
        <g clipPath="url(#dx-mark)" className="dx-loader-bars">
          {Array.from({ length: COLUMNS }, (_, i) => (
            <rect
              key={i}
              x={(i / COLUMNS) * width}
              y={0}
              width={width / COLUMNS - 9}
              height={height}
              transform="scale(1 0)"
            />
          ))}
        </g>
        <path d={LOGO_PATH} pathLength={1} className="dx-loader-line" />
      </svg>
      <div className="dx-loader-text" aria-hidden>
        <ul>
          {steps.map((step) => (
            <li key={step} data-step>
              {step}
            </li>
          ))}
          <li className="dx-loader-welcome">{t("loadReady")}</li>
        </ul>
        <p>
          <span data-count>000</span>
        </p>
      </div>
    </div>
  );
}
