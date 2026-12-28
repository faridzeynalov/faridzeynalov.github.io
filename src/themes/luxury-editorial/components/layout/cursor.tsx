"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

/**
 * A small ring that trails the pointer (which stays as it is), widens over links and opens into a
 * disc with an arrow over a project's name. Mice only, and not with reduced motion.
 */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const media = gsap.matchMedia();
    media.add(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
      () => {
        const ring = ref.current!;
        const x = gsap.quickTo(ring, "x", { duration: 0.55, ease: "power3" });
        const y = gsap.quickTo(ring, "y", { duration: 0.55, ease: "power3" });
        const move = (event: PointerEvent) => {
          if (event.pointerType !== "mouse") return;
          x(event.clientX);
          y(event.clientY);
          const target = event.target instanceof Element ? event.target : null;
          ring.dataset.state = target?.closest("[data-cursor='open']")
            ? "open"
            : target?.closest("a, button, label, summary, [role='button']")
              ? "link"
              : "rest";
        };
        const leave = () => delete ring.dataset.state;
        window.addEventListener("pointermove", move, { passive: true });
        document.documentElement.addEventListener("pointerleave", leave);
        return () => {
          window.removeEventListener("pointermove", move);
          document.documentElement.removeEventListener("pointerleave", leave);
          leave();
        };
      },
    );
    return () => media.revert();
  }, []);

  return (
    <div ref={ref} className="cursor" aria-hidden>
      <span />
    </div>
  );
}
