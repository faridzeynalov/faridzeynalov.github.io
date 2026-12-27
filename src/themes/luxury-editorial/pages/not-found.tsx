import { localeNames, routing } from "@/i18n/routing";
import { localizedPath } from "@/lib/i18n-metadata";
import { basePath } from "@/lib/site";

export function NotFoundPage() {
  return (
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
  );
}
