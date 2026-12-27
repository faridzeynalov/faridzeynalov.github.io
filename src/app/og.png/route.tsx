import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { LOGO_PATH, LOGO_VIEWBOX } from "@/components/layout/logo-path";
import { getProfile } from "@/data/profile";

// The shared preview image is in English, the default language.
const profile = getProfile("en");

// Rendered once at build time, as a real .png so hosts send the right content type to crawlers.
export const dynamic = "force-static";

const size = { width: 1200, height: 630 };

/** Set tight letter by letter: with letter-spacing the renderer cuts the edge of the last one. */
const letters = (text: string) =>
  [...text].map((letter, index) => (
    <span key={index} style={{ marginLeft: index ? -14 : 0 }}>
      {letter}
    </span>
  ));

/** The home page's opening: the first name behind the sculpture, the surname in front of it. */
export async function GET() {
  const [font, sculpture] = await Promise.all([
    readFile(join(process.cwd(), "src/fonts/playfair/og-light.woff")),
    readFile(join(process.cwd(), "src/assets/og/sculpture.png"), "base64"),
  ]);
  const [first, ...rest] = profile.name.split(" ");
  const name = { position: "absolute", fontSize: 285, lineHeight: 1, display: "flex" } as const;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        background: "#090909",
        color: "#f1efea",
        fontFamily: "Playfair",
      }}
    >
      <div style={{ ...name, left: 36, top: 10 }}>{letters(first)}</div>
      {/* eslint-disable-next-line @next/next/no-img-element -- rendered to a PNG, not to a page */}
      <img
        src={`data:image/png;base64,${sculpture}`}
        alt=""
        {...size}
        style={{ position: "absolute", left: 95, top: 0 }}
      />
      <div style={{ ...name, right: 48, bottom: 10 }}>{letters(rest.join(" "))}</div>
      <svg
        width={54}
        height={47}
        viewBox={LOGO_VIEWBOX}
        style={{ position: "absolute", right: 52, top: 46 }}
      >
        <path d={LOGO_PATH} fill="#f1efea" />
      </svg>
      <div style={{ position: "absolute", left: 44, top: 296, fontSize: 30 }}>
        Frontend Developer
      </div>
    </div>,
    { ...size, fonts: [{ name: "Playfair", data: font, weight: 300, style: "normal" }] },
  );
}
