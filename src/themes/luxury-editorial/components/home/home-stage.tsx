"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  NARROW_CUES,
  WIDE_CUES,
  type Cue,
} from "@/themes/luxury-editorial/components/home/choreography";
import { createStage, REST, type Stage } from "@/themes/luxury-editorial/components/sculpture/pose";
import { Sculpture } from "@/themes/luxury-editorial/components/sculpture/sculpture";
import { DRAPE, gsap, NARROW, ScrollTrigger, WIDE } from "@/lib/gsap";

/** Lays the cues out along the page: one timeline whose clock is the scroll position in pixels. */
function scoreFor(cues: Cue[], stage: Stage) {
  const viewport = window.innerHeight;
  const placed = cues.flatMap((cue) => {
    const scene = document.querySelector<HTMLElement>(`[data-scene="${cue.scene}"]`);
    if (!scene) return [];
    const box = scene.getBoundingClientRect();
    const start = box.top + window.scrollY;
    return [{ ...cue, time: Math.max(0, start + cue.at * (box.height - viewport)) }];
  });
  Object.assign(stage.pose, REST);
  const score = gsap.timeline({ paused: true });
  placed.forEach((cue, index) => {
    if (index === 0) return void Object.assign(stage.pose, cue.pose);
    const from = placed[index - 1].time;
    score.to(
      stage.pose,
      { ...cue.pose, duration: Math.max(1, cue.time - from), ease: cue.ease ?? "sine.inOut" },
      from,
    );
  });
  return score;
}

/** Everything on the home page, with the sculpture standing between its back and front layers. */
export function HomeStage({ children }: { children: ReactNode }) {
  const [stage] = useState(() => createStage(WIDE_CUES[0].pose));
  const [loaded, setLoaded] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const media = gsap.matchMedia();
    const direct = (cues: Cue[]) => {
      let score = scoreFor(cues, stage);
      const follow = () => {
        score.time(window.scrollY);
        stage.wake();
      };
      const trigger = ScrollTrigger.create({
        trigger: root.current,
        start: 0,
        end: "max",
        onUpdate: follow,
        onRefresh: () => {
          score.kill();
          score = scoreFor(cues, stage);
          follow();
        },
      });
      follow();
      return () => {
        trigger.kill();
        score.kill();
      };
    };
    media.add(WIDE, () => direct(WIDE_CUES));
    media.add(NARROW, () => direct(NARROW_CUES));
    // Fonts change the sections' heights once they arrive.
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => media.revert();
  }, [stage]);

  // Everything marked data-draw is a hairline that draws itself as it comes into view.
  useEffect(() => {
    const media = gsap.matchMedia(root);
    media.add(WIDE.replace(" and (min-width: 768px)", ""), () => {
      for (const line of gsap.utils.toArray<HTMLElement>("[data-draw]")) {
        gsap.from(line, {
          scaleX: 0,
          transformOrigin: "left",
          duration: 1.6,
          ease: DRAPE,
          scrollTrigger: { trigger: line, start: "top 88%" },
        });
      }
    });
    return () => media.revert();
  }, []);

  return (
    <div ref={root} className="home" data-loaded={loaded || undefined}>
      <span className="home-loading" aria-hidden />
      <Sculpture stage={stage} onReady={() => setLoaded(true)} />
      {children}
    </div>
  );
}
