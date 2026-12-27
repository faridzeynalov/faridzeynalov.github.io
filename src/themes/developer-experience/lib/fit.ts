import type { CSSProperties } from "react";

/** The longest word's length, for headings that must fit it on one line (see --fit in theme.css). */
export function longest(text: string) {
  const length = Math.max(...text.split(/\s+/).map((word) => Array.from(word).length));
  return { "--longest": length } as CSSProperties;
}
