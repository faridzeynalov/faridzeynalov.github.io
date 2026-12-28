import type { Metadata } from "next";
import { routing } from "@/i18n/routing";
import { basePath } from "@/lib/site";
import { getSiteTheme } from "@/themes/site-theme";
import "./globals.css";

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

export default async function NotFound() {
  const theme = await getSiteTheme();
  return (
    <html lang="en" data-skin="classic" data-theme={theme.id} className={`dark ${theme.className}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: legacyRedirect }} />
      </head>
      <body className="min-h-dvh">
        <theme.NotFound />
      </body>
    </html>
  );
}
