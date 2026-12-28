import { useEffect, useRef } from "react";

/**
 * What takes the form's place once the message is sent: brought to the middle of the window, with
 * its heading focused so that screen readers read it out.
 */
export function useSentPanel<T extends HTMLElement>() {
  const panel = useRef<T>(null);
  useEffect(() => {
    const element = panel.current!;
    element.querySelector<HTMLElement>("h2")!.focus({ preventScroll: true });
    const box = element.getBoundingClientRect();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: window.scrollY + box.top + box.height / 2 - window.innerHeight / 2,
      behavior: still ? "instant" : "smooth",
    });
  }, []);
  return panel;
}
