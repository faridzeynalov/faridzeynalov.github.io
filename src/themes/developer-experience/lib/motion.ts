import { gsap } from "@/lib/gsap";

/** Counts an element's own number up from zero, keeping what follows it ("25+"). */
export function countUp(element: HTMLElement, duration = 1.2) {
  // Kept on the element: by the next time this runs, its text may be a number on the way.
  const text = (element.dataset.full ??= element.textContent ?? "");
  const target = Number.parseInt(text, 10);
  if (Number.isNaN(target)) return gsap.timeline();
  const after = text.slice(String(target).length);
  const state = { value: 0 };
  return gsap.fromTo(state, { value: 0 }, {
    value: target,
    duration,
    ease: "power1.out",
    onUpdate: () => (element.textContent = `${Math.round(state.value)}${after}`),
  } as gsap.TweenVars);
}
