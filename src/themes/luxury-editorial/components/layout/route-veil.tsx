"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/** Long enough for the veil to have closed, however quickly the next page is ready. */
const CLOSED_FOR = 380;

/**
 * Moving from page to page: a dark sheet comes up over the page that is being left and lifts off
 * the one that arrives. Also puts the scroll position right: a new page starts at its top (or at
 * its #section), and back/forward return to where the visitor was.
 */
export function RouteVeil() {
  const pathname = usePathname();
  const [state, setState] = useState<"open" | "closing" | "lifting">("open");
  const closedAt = useRef(0);
  const fromHistory = useRef(false);
  const firstRender = useRef(true);
  /** Scroll position per URL, saved when leaving a page, restored on back/forward. */
  const positions = useRef(new Map<string, number>());
  /** The page on screen (on popstate the URL has already changed). */
  const shown = useRef("");
  const key = () => `${window.location.pathname}${window.location.search}`;

  useEffect(() => {
    // The browser's own restoration runs before the next page has laid out, so it lands short.
    const restoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    shown.current = key();

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest?.("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if ((anchor.target && anchor.target !== "_self") || anchor.hasAttribute("download")) return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname)
        return;
      fromHistory.current = false;
      positions.current.set(key(), window.scrollY);
      closedAt.current = performance.now();
      setState("closing");
    };
    const onPopState = () => {
      fromHistory.current = true;
      positions.current.set(shown.current, window.scrollY);
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPopState);
    return () => {
      window.history.scrollRestoration = restoration;
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPopState);
    };
  }, []);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    shown.current = key();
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
      const top = positions.current.get(key()) ?? 0;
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

    const wait = Math.max(0, CLOSED_FOR - (performance.now() - closedAt.current));
    const lift = window.setTimeout(
      () => setState((now) => (now === "closing" ? "lifting" : now)),
      wait,
    );
    return () => {
      window.clearTimeout(lift);
      cancelAnimationFrame(frame);
    };
  }, [pathname]);

  // A page that never arrives (offline, an error) must not stay covered.
  useEffect(() => {
    if (state !== "closing") return;
    const timeout = window.setTimeout(() => setState("lifting"), 6000);
    return () => window.clearTimeout(timeout);
  }, [state]);

  return (
    <div
      className="route-veil print:hidden"
      data-state={state}
      onTransitionEnd={() => setState((now) => (now === "lifting" ? "open" : now))}
      aria-hidden
    />
  );
}
