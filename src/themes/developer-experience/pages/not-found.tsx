import { localeNames, routing } from "@/i18n/routing";
import { localizedPath } from "@/lib/i18n-metadata";
import { basePath } from "@/lib/site";
import { Code } from "@/themes/developer-experience/components/code";
import { Choreography } from "@/themes/developer-experience/world/choreography";
import { World } from "@/themes/developer-experience/world/stage";
import type { Cue } from "@/themes/developer-experience/world/world";

const cues: Cue[] = [
  {
    scene: "lost",
    at: 0,
    form: "lost",
    x: 0.06,
    y: 0.08,
    scale: 1.2,
    rx: 0.12,
    ry: -0.35,
    frame: 0.6,
    narrow: { x: 0, y: 0.12, scale: 1.05 },
  },
];

/** Some of the pieces are missing: the number is there, but not all of it is in place. */
export function NotFoundPage() {
  return (
    <>
      <div className="dx-ground" aria-hidden />
      <World />
      <Choreography cues={cues} />
      <main className="dx-main dx-lost" data-scene="lost">
        <Code lines={["const page = await find(url);", "// null"]} />
        <div>
          <h1>Nothing at this address.</h1>
          <p>The page doesn&rsquo;t exist, or it has moved.</p>
          <nav aria-label="Language">
            {routing.locales.map((locale) => (
              <a
                key={locale}
                href={`${basePath}${localizedPath(locale, "/")}`}
                hrefLang={locale}
                lang={locale}
                className="dx-link"
              >
                {localeNames[locale].native}
              </a>
            ))}
          </nav>
        </div>
      </main>
    </>
  );
}
