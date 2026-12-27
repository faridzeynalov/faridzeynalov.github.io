import { Martian_Mono } from "next/font/google";
import { geistVariables } from "@/fonts/geist";

/**
 * Headlines: a monospace with a width axis, set narrow. Not preloaded, because the other design's
 * pages would then fetch it too; the loading screen covers its arrival.
 */
const martian = Martian_Mono({
  variable: "--font-martian",
  subsets: ["latin", "latin-ext", "cyrillic"],
  axes: ["wdth"],
  preload: false,
});

export const fontVariables = `${martian.variable} ${geistVariables}`;
