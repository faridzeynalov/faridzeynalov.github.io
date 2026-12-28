"use client";

import { useEffect } from "react";
import { gsap, MOTION, ScrollTrigger } from "@/lib/gsap";
import { sample, world, type Cue, type PlacedCue } from "@/themes/developer-experience/world/world";

/** Portrait windows, phones and upright tablets, have their own poses: above the text, not beside it. */
const WIDE = `${MOTION} and (min-width: 1024px)`;
const NARROW = `${MOTION} and (max-width: 1023.98px)`;

/** Finds each cue's scroll position; the scenes' heights change as fonts and images arrive. */
function place(cues: Cue[], narrow: boolean): PlacedCue[] {
  const height = window.innerHeight;
  return cues
    .flatMap(({ scene, at, narrow: change, ...shot }) => {
      const element = document.querySelector<HTMLElement>(`[data-scene="${scene}"]`);
      if (!element) return [];
      const box = element.getBoundingClientRect();
      const run = Math.max(box.height - height, height * 0.5);
      return [
        {
          y: Math.max(0, box.top + window.scrollY + at * run),
          shot: narrow ? { ...shot, ...change } : shot,
        },
      ];
    })
    .sort((a, b) => a.y - b.y);
}

/**
 * A page's part for the 3D object: which form and pose it has where. Arriving from another page,
 * the object turns from whatever it was into this page's first cue.
 */
export function Choreography({ cues, accent = "#c8f542" }: { cues: Cue[]; accent?: string }) {
  useEffect(() => {
    world.accent = accent;
    world.unwind = true;
    world.choose(null);
    const media = gsap.matchMedia();
    const direct = (narrow: boolean) => {
      let placed = place(cues, narrow);
      const follow = () => {
        if (placed.length) world.set(sample(placed, window.scrollY));
      };
      const trigger = ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: follow,
        onRefresh: () => {
          placed = place(cues, narrow);
          follow();
        },
      });
      follow();
      return () => trigger.kill();
    };
    media.add(WIDE, () => direct(false));
    media.add(NARROW, () => direct(true));
    // Reduced motion: the first cue, and it stays there.
    media.add("(prefers-reduced-motion: reduce)", () => {
      const { form, scene: _scene, at: _at, narrow, ...pose } = cues[0];
      const small = window.innerWidth < 1024;
      world.set({
        from: form,
        to: form,
        mix: 0,
        pose: { ...pose, ...(small ? narrow : {}), light: Math.min(0.7, pose.light ?? 1) },
      });
    });
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => media.revert();
  }, [cues, accent]);
  return null;
}

/** Light passes over the object now and then while the window is at the top of the page. */
export function Pulse({ every = 5200 }: { every?: number }) {
  useEffect(() => {
    if (!window.matchMedia(MOTION).matches) return;
    const timer = window.setInterval(() => {
      if (!document.hidden && window.scrollY < window.innerHeight * 0.7) world.pulse();
    }, every);
    return () => window.clearInterval(timer);
  }, [every]);
  return null;
}
