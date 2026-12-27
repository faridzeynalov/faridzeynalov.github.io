import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** The page's two curves: "settle" lands things, "drape" carries them from one place to another. */
export const SETTLE = "settle";
export const DRAPE = "drape";

gsap.registerPlugin(ScrollTrigger, CustomEase);
CustomEase.create(SETTLE, "0.16, 1, 0.3, 1");
CustomEase.create(DRAPE, "0.7, 0, 0.15, 1");
// The address bar sliding away on phones isn't a resize worth re-measuring for.
ScrollTrigger.config({ ignoreMobileResize: true });

/** Scroll choreography runs only for these visitors; everyone else gets the page laid out flat. */
export const MOTION = "(prefers-reduced-motion: no-preference)";
export const WIDE = `${MOTION} and (min-width: 768px)`;
export const NARROW = `${MOTION} and (max-width: 767.98px)`;

export { gsap, ScrollTrigger };
