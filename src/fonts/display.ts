import localFont from "next/font/local";

/**
 * The display serif: Playfair's cut for very large sizes, for Latin (with Azerbaijani) and
 * Cyrillic. Built by scripts/build-display-font.py. The Cyrillic files load only on Russian pages.
 */
const latin = localFont({
  src: [
    { path: "./playfair/playfair-display-roman-latin.woff2", style: "normal", weight: "300 700" },
    { path: "./playfair/playfair-display-italic-latin.woff2", style: "italic", weight: "300 700" },
  ],
  variable: "--font-display-latin",
  adjustFontFallback: "Times New Roman",
});

const cyrillic = localFont({
  src: [
    {
      path: "./playfair/playfair-display-roman-cyrillic.woff2",
      style: "normal",
      weight: "300 700",
    },
    {
      path: "./playfair/playfair-display-italic-cyrillic.woff2",
      style: "italic",
      weight: "300 700",
    },
  ],
  variable: "--font-display-cyrillic",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0400-045F, U+0490-0491" }],
});

export const displayFontVariables = `${latin.variable} ${cyrillic.variable}`;
