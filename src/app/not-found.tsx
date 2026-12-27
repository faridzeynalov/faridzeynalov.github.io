import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { localeNames, routing } from "@/i18n/routing";
import { localizedPath } from "@/lib/i18n-metadata";
import { basePath } from "@/lib/site";
import { displayFontVariables } from "@/fonts/display";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin", "latin-ext"] });

export const metadata: Metadata = {
  title: "Page not found · Farid Zeynalov",
  robots: { index: false },
};

/**
 * Served (out/404.html) for every unknown URL. Older link styles are redirected by Vercel before
 * they get here (vercel.json); this covers any other static host: a trailing slash
 * (/portfolio/panorama/) and the /en prefix (/en/about) are dropped.
 */
const legacyRedirect = `(function(){try{var base=${JSON.stringify(basePath)};var p=location.pathname;if(base&&p.indexOf(base)===0)p=p.slice(base.length)||"/";var q=p.replace(/\\/+$/,"")||"/";var d="/"+${JSON.stringify(routing.defaultLocale)};if(q===d)q="/";else if(q.indexOf(d+"/")===0)q=q.slice(d.length);if(q!==p)location.replace(base+(q==="/"&&base?"/":q)+location.search+location.hash);}catch(e){}})();`;

export default function NotFound() {
  return (
    <html
      lang="en"
      data-skin="classic"
      className={`dark ${geistSans.variable} ${displayFontVariables}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: legacyRedirect }} />
      </head>
      <body className="min-h-dvh">
        <main className="container-page flex min-h-dvh flex-col justify-between py-8">
          <p className="text-fg-muted">404</p>
          <div>
            <h1 className="text-[clamp(4rem,19vw,20rem)] leading-[0.85]">
              Nothing <em className="accent-text">here</em>
            </h1>
            <p className="mt-10 max-w-md text-lg text-fg-muted">
              The page you&rsquo;re looking for doesn&rsquo;t exist or has moved.
            </p>
          </div>
          <nav aria-label="Language" className="flex flex-wrap gap-x-8">
            {routing.locales.map((locale) => (
              <a
                key={locale}
                href={`${basePath}${localizedPath(locale, "/")}`}
                hrefLang={locale}
                lang={locale}
                className="text-link"
              >
                {localeNames[locale].native}
              </a>
            ))}
          </nav>
        </main>
      </body>
    </html>
  );
}
