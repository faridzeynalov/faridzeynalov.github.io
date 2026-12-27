import { Geist, Geist_Mono } from "next/font/google";

// Latin-ext covers Azerbaijani (ə, ğ, ı, ş …); Cyrillic covers Russian.
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "latin-ext", "cyrillic"],
});
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin", "latin-ext", "cyrillic"],
});

/** Running text and code, in both designs. */
export const geistVariables = `${geistSans.variable} ${geistMono.variable}`;
