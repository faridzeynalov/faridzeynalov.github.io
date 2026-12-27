"use client";

import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import { FlatRibbon } from "@/themes/luxury-editorial/components/sculpture/flat-ribbon";
import type { Stage } from "@/themes/luxury-editorial/components/sculpture/pose";
import { gsap, MOTION } from "@/lib/gsap";
import { onBooted } from "@/themes/shared/boot";

const SculptureCanvas = lazy(() => import("@/themes/luxury-editorial/components/sculpture/canvas"));

type Mode = "waiting" | "moving" | "still" | "flat";

function hasWebGL() {
  try {
    const context = document.createElement("canvas").getContext("webgl2");
    context?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!context;
  } catch {
    return false;
  }
}

/** Anything that fails inside the canvas leaves the drawing in its place, not a broken page. */
class Safely extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <FlatRibbon /> : this.props.children;
  }
}

/**
 * The page's one visual object, fixed behind the text and in front of the layers marked as behind
 * it. Loads after the page is idle, makes its entrance, then follows `stage`.
 */
export function Sculpture({ stage, onReady }: { stage: Stage; onReady?: () => void }) {
  const [mode, setMode] = useState<Mode>("waiting");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const start = () => {
      if (!hasWebGL()) return setMode("flat");
      const moving = window.matchMedia(MOTION).matches;
      stage.entrance = moving ? 0 : 1;
      setMode(moving ? "moving" : "still");
    };
    if (!("requestIdleCallback" in window)) {
      const timer = setTimeout(start, 200);
      return () => clearTimeout(timer);
    }
    const idle = requestIdleCallback(start, { timeout: 800 });
    return () => cancelIdleCallback(idle);
  }, [stage]);

  useEffect(() => {
    if (mode === "flat" || ready) onReady?.();
    if (!ready || mode !== "moving") return;
    const entrance = gsap.to(stage, {
      entrance: 1,
      duration: 3.2,
      ease: "expo.out",
      paused: true,
      onUpdate: () => stage.wake(),
    });
    // On a first visit the entrance waits for the loading screen to lift.
    const cancel = onBooted(() => entrance.play());
    const point = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      stage.pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      stage.pointer.y = 1 - (event.clientY / window.innerHeight) * 2;
      stage.wake();
    };
    window.addEventListener("pointermove", point, { passive: true });
    return () => {
      cancel();
      entrance.kill();
      window.removeEventListener("pointermove", point);
    };
  }, [mode, ready, stage, onReady]);

  return (
    <div className="sculpture" data-ready={ready || undefined} aria-hidden>
      {mode === "flat" && <FlatRibbon />}
      {(mode === "moving" || mode === "still") && (
        <Safely>
          <Suspense fallback={null}>
            <SculptureCanvas
              stage={stage}
              still={mode === "still"}
              onReady={() => setReady(true)}
              onLost={() => setMode("flat")}
            />
          </Suspense>
        </Safely>
      )}
    </div>
  );
}
