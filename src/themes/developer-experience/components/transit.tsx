"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import { gsap, MOTION, ScrollTrigger } from "@/lib/gsap";
import { withoutBasePath } from "@/lib/site";
import { formFor, withoutLocale } from "@/themes/developer-experience/lib/routes";
import { world } from "@/themes/developer-experience/world/world";

const COLUMNS = 8;
const ROWS = 6;
const CELLS = Array.from({ length: COLUMNS * ROWS }, (_, i) => i);

/** A page that never arrives (offline, an error) is asked for the plain way after this long. */
const GIVE_UP = 7000;

/**
 * Kept outside the component: switching language replaces the whole document, and the new one's
 * Transit has to know that it is arriving behind closed cells.
 */
let arriving: "forward" | "back" | null = null;

const urlKey = () => `${window.location.pathname}${window.location.search}`;
const moving = () => window.matchMedia(MOTION).matches;

/**
 * Page to page. The page being left is taken over by a technical grid, spreading from where the
 * visitor clicked, while the 3D object comes forward and turns into the next page's form; then the
 * grid opens on the new page. Going back runs the other way: the grid is there at once and
 * leaves from the opposite side. Also keeps scroll positions, as the browser would.
 */
export function Transit() {
  const root = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();
  const first = useRef(true);
  const fromHistory = useRef(false);
  const positions = useRef(new Map<string, number>());
  const shown = useRef("");
  const leaving = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const element = root.current!;
    const cells = gsap.utils.toArray<HTMLElement>(".dx-cell", element);
    const label = element.querySelector<HTMLElement>(".dx-transit-path")!;
    const restoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    shown.current = urlKey();

    const name = (path: string) => (label.textContent = withoutLocale(path));
    const raise = (path: string) => {
      document.documentElement.dataset.transit = "";
      world.hold = { x: 0, y: 0, scale: 0.6, spread: 0.12, light: 1, frame: 1, rx: 0.35 };
      world.choose(formFor(path));
    };

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest?.("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if ((anchor.target && anchor.target !== "_self") || anchor.hasAttribute("download")) return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname)
        return;
      const path = withoutBasePath(url.pathname);
      if (/^\/(admin|api)(\/|$)/.test(path) || /\.\w+$/.test(path)) return;
      positions.current.set(urlKey(), window.scrollY);
      if (!moving()) return;
      // The link's own handlers still run (closing a menu, remembering the language); only the
      // navigation waits for the grid to close.
      event.preventDefault();
      if (leaving.current) return;
      const target = `${path}${url.search}${url.hash}`;
      router.prefetch(target);
      arriving = "forward";
      const column = gsap.utils.clamp(
        0,
        COLUMNS - 1,
        Math.floor((event.clientX / window.innerWidth) * COLUMNS),
      );
      const row = gsap.utils.clamp(
        0,
        ROWS - 1,
        Math.floor((event.clientY / window.innerHeight) * ROWS),
      );
      name(path);
      raise(path);
      leaving.current = gsap
        .timeline({
          onComplete: () => {
            router.push(target);
            window.setTimeout(() => {
              if (leaving.current) window.location.assign(url.href);
            }, GIVE_UP);
          },
        })
        .set(element, { visibility: "visible" })
        .fromTo(
          cells,
          { opacity: 0, scale: 0.6 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.26,
            ease: "power2.out",
            stagger: { grid: [ROWS, COLUMNS], from: row * COLUMNS + column, amount: 0.24 },
          },
          0,
        )
        .fromTo(
          label,
          { clipPath: "inset(0 100% 0 0)" },
          { clipPath: "inset(0 0% 0 0)", duration: 0.34, ease: "steps(14)" },
          0.12,
        );
    };

    const onPopState = () => {
      fromHistory.current = true;
      positions.current.set(shown.current, window.scrollY);
      const path = withoutBasePath(window.location.pathname);
      if (path === withoutBasePath(shown.current.split("?")[0]) || !moving()) return;
      leaving.current?.kill();
      leaving.current = null;
      arriving = "back";
      name(path);
      raise(path);
      gsap.set(element, { visibility: "visible" });
      gsap.set(cells, { opacity: 1, scale: 1 });
      gsap.set(label, { clipPath: "inset(0 0% 0 0)" });
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPopState);
    return () => {
      window.history.scrollRestoration = restoration;
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPopState);
    };
  }, [router]);

  // The new page is in place, behind the grid.
  useLayoutEffect(() => {
    const element = root.current!;
    if (first.current) {
      first.current = false;
      if (!arriving) return;
      gsap.set(element, { visibility: "visible" });
    }
    leaving.current = null;
    shown.current = urlKey();
    let frame = 0;
    const deadline = performance.now() + 1500;
    /** Retried while the page is still growing to its full height. */
    const settle = (target: () => number | null) => {
      const top = target();
      if (top !== null) window.scrollTo({ top, behavior: "instant" });
      const there = top !== null && Math.abs(window.scrollY - top) <= 2;
      if (!there && performance.now() < deadline)
        frame = requestAnimationFrame(() => settle(target));
    };
    const { hash } = window.location;
    if (fromHistory.current) {
      const top = positions.current.get(urlKey()) ?? 0;
      settle(() => top);
    } else if (hash) {
      settle(() => {
        const section = document.getElementById(decodeURIComponent(hash.slice(1)));
        return section && section.getBoundingClientRect().top + window.scrollY;
      });
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    fromHistory.current = false;

    const way = arriving;
    arriving = null;
    const refresh = requestAnimationFrame(() => ScrollTrigger.refresh());
    if (!way) return () => cancelAnimationFrame(frame);

    const cells = gsap.utils.toArray<HTMLElement>(".dx-cell", element);
    const label = element.querySelector<HTMLElement>(".dx-transit-path")!;
    gsap.set(cells, { opacity: 1, scale: 1 });
    const open = gsap
      .timeline({
        delay: 0.16,
        onStart: () => {
          world.hold = null;
          world.wake();
          delete document.documentElement.dataset.transit;
        },
        onComplete: () => void gsap.set(element, { visibility: "hidden" }),
      })
      .to(cells, {
        scaleY: way === "forward" ? 0 : 1,
        scaleX: way === "forward" ? 1 : 0,
        transformOrigin: way === "forward" ? "50% 0%" : "100% 50%",
        duration: 0.46,
        ease: "power3.inOut",
        stagger: {
          grid: [ROWS, COLUMNS],
          axis: "x",
          from: way === "forward" ? "start" : "end",
          amount: 0.26,
        },
      })
      .to(
        label,
        {
          clipPath: way === "forward" ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)",
          duration: 0.3,
          ease: "steps(12)",
        },
        0.05,
      )
      .set(cells, { clearProps: "transformOrigin" });
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(refresh);
      open.progress(1).kill();
    };
  }, [pathname]);

  return (
    <div ref={root} className="dx-transit" aria-hidden>
      <div className="dx-cells">
        {CELLS.map((cell) => (
          <i key={cell} className="dx-cell" />
        ))}
      </div>
      <p className="dx-transit-path" />
    </div>
  );
}
