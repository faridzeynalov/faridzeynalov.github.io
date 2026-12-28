import config from "@payload-config";
import { cookies, draftMode } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { getPayload } from "payload";
import { PREVIEW_COOKIE } from "@/themes/active-theme";
import { isThemeId } from "@/themes/registry";

/** A path on this site; anything else ("//evil.example", a full URL) becomes the home page. */
function localPath(value: string | null) {
  return value && /^\/(?![/\\])/.test(value) ? value : "/";
}

function go(request: NextRequest, path: string) {
  return NextResponse.redirect(new URL(path, request.nextUrl.origin), 303);
}

/**
 * Opens the site in another design for the administrator who asks, and for nobody else: it turns
 * on Next.js draft mode (a signed cookie in this browser) and never touches the saved choice.
 */
export async function GET(request: NextRequest) {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: request.headers });
  if (user?.collection !== "users") {
    return NextResponse.json({ error: "Administrators only" }, { status: 403 });
  }
  const theme = request.nextUrl.searchParams.get("theme");
  if (!isThemeId(theme)) return NextResponse.json({ error: "Unknown theme" }, { status: 400 });

  (await draftMode()).enable();
  // Session cookie: the preview ends with the browser, if not before.
  (await cookies()).set(PREVIEW_COOKIE, theme, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
  return go(request, localPath(request.nextUrl.searchParams.get("to")));
}

/** Leaves the preview. Only ever removes the caller's own cookies, so it asks for nothing. */
export async function POST(request: NextRequest) {
  (await draftMode()).disable();
  (await cookies()).delete(PREVIEW_COOKIE);
  return go(request, localPath(request.nextUrl.searchParams.get("to")));
}
