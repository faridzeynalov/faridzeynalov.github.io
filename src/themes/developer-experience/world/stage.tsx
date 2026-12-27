"use client";

import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import { gsap, MOTION } from "@/lib/gsap";
import { SOURCE, tokenize } from "@/themes/developer-experience/lib/tokens";
import { world } from "@/themes/developer-experience/world/world";
import { onBooted } from "@/themes/shared/boot";

const load = () => import("@/themes/developer-experience/world/canvas");
const WorldCanvas = lazy(load);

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

let settle: () => void;
/** The object has drawn its first frame, or never will: what the loading screen waits for. */
export const worldReady = new Promise<void>((resolve) => (settle = resolve));

/** The object as a drawing, where WebGL isn't available: the same words as flat bars. */
function FlatSource() {
  return (
    <svg className="dx-flat" viewBox="0 0 640 480" aria-hidden>
      {SOURCE.map((line, row) => {
        let column = 0;
        return tokenize(line).map(({ text, kind }, index) => {
          const x = column * 9;
          column += text.length;
          return kind === "space" ? null : (
            <rect
              key={`${row}-${index}`}
              x={x}
              y={row * 16 + 4}
              width={text.length * 9 - 3}
              height={8}
              data-kind={kind}
            />
          );
        });
      })}
    </svg>
  );
}

/** Anything that fails inside the canvas leaves the drawing in its place, not a broken page. */
class Safely extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    settle();
  }
  render() {
    return this.state.failed ? <FlatSource /> : this.props.children;
  }
}

/**
 * The one 3D object, fixed behind every page of the site and kept across navigation. On a first
 * visit it loads behind the loading screen; later, once the page is idle.
 */
export function World() {
  const [mode, setMode] = useState<Mode>("waiting");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const start = () => {
      if (!hasWebGL()) {
        settle();
        return setMode("flat");
      }
      setMode(window.matchMedia(MOTION).matches ? "moving" : "still");
    };
    if (!("requestIdleCallback" in window)) {
      const timer = setTimeout(start, 120);
      return () => clearTimeout(timer);
    }
    const idle = requestIdleCallback(start, { timeout: 500 });
    return () => cancelIdleCallback(idle);
  }, []);

  useEffect(() => {
    if (!ready) return;
    settle();
    if (mode === "still") {
      world.born = 1;
      world.wake();
      return;
    }
    if (mode !== "moving") return;
    const assembly = gsap.fromTo(
      world,
      { born: 0 },
      { born: 1, duration: 2.6, ease: "power2.out", paused: true, onUpdate: () => world.wake() },
    );
    const cancel = onBooted(() => assembly.play());
    const point = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      world.pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      world.pointer.y = 1 - (event.clientY / window.innerHeight) * 2;
      world.pointer.active = 1;
      world.wake();
    };
    const leave = () => {
      world.pointer.active = 0;
      world.wake();
    };
    window.addEventListener("pointermove", point, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      cancel();
      assembly.kill();
      window.removeEventListener("pointermove", point);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [ready, mode]);

  return (
    <div className="dx-world" data-ready={ready || undefined} data-mode={mode} aria-hidden>
      {mode === "flat" && <FlatSource />}
      {(mode === "moving" || mode === "still") && (
        <Safely>
          <Suspense fallback={null}>
            <WorldCanvas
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
