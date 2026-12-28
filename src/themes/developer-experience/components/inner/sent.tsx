"use client";

import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { useSentPanel } from "@/components/contact/use-sent-panel";
import { world, type Pose } from "@/themes/developer-experience/world/world";

/** Portrait windows have the tick above the text, the others beside it (as in choreography.tsx). */
const WIDE: Partial<Pose> = { x: 0.23, y: 0.02, scale: 0.86, rx: 0.08, ry: -0.42, rz: 0 };
const NARROW: Partial<Pose> = { x: 0, y: 0.2, scale: 0.72, rx: 0.08, ry: -0.35, rz: 0 };

/**
 * The message is sent: the object behind the page becomes a tick, lit all over, for as long as
 * this is in view.
 */
export function Sent({ to, onAgain }: { to: string; onAgain: () => void }) {
  const t = useTranslations("Composer");
  const panel = useSentPanel<HTMLDivElement>();

  useEffect(() => {
    let mine: Partial<Pose> | null = null;
    let sweep = 0;
    const release = () => {
      window.clearTimeout(sweep);
      // A page transition may have taken the object over in the meantime.
      if (mine && world.hold === mine) world.hold = null;
      if (world.pick === "check") world.choose(null);
      mine = null;
      world.wake();
    };
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return release();
        if (mine) return;
        const pose = window.innerWidth < 1024 ? NARROW : WIDE;
        mine = { ...pose, spread: 0, light: 1, frame: 0.8, glow: 1 };
        world.hold = mine;
        world.choose("check");
        // Light runs over it once the pieces have landed.
        sweep = window.setTimeout(() => world.pulse(), 1500);
      },
      { rootMargin: "-25% 0px" },
    );
    watch.observe(panel.current!);
    return () => {
      watch.disconnect();
      release();
    };
  }, [panel]);

  return (
    <div ref={panel} className="dx-sent">
      {/* Only where the object can't be the tick (see theme.css). */}
      <svg viewBox="0 0 48 40" aria-hidden className="dx-sent-tick">
        <path d="M4 21 17 34 44 5" fill="none" stroke="currentColor" strokeWidth="8" />
      </svg>
      <h2 tabIndex={-1}>{t("sentTitle")}</h2>
      <p>{t.rich("sentText", { email: to, strong: (text) => <strong>{text}</strong> })}</p>
      <button type="button" className="dx-go" onClick={onAgain}>
        {t("another")}
      </button>
    </div>
  );
}
