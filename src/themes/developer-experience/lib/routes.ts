import type { FormId } from "@/themes/developer-experience/world/world";

/** "/az/portfolio/24k" -> "/portfolio/24k" */
export const withoutLocale = (path: string) => path.replace(/^\/(az|ru|en)(?=\/|$)/, "") || "/";

/** The form a page opens with, so a page transition can already turn towards it. */
export function formFor(path: string): FormId {
  const [section, slug] = withoutLocale(path).split("/").slice(1);
  if (section === "portfolio") return slug ? `sig:${slug}` : "tunnel";
  if (section === "about") return "knot";
  if (section === "services") return "field";
  if (section === "contact") return "prompt";
  if (section === "portal") return "field";
  if (section === "cv") return "graph";
  return "source";
}
