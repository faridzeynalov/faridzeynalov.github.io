import type { ReactNode } from "react";

/** A browser window reduced to what matters: its address, and the page. */
export function Browser({ domain, children }: { domain: string; children: ReactNode }) {
  return (
    <figure className="dx-browser">
      <figcaption>
        <span>https://</span>
        {domain}
      </figcaption>
      <div>{children}</div>
    </figure>
  );
}
