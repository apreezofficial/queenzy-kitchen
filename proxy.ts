import { NextResponse, type NextRequest } from "next/server";

// One deployment serves two hosts:
//   queenyskitchen.com        the public site and online ordering
//   admin.queenyskitchen.com  the staff POS and dashboard (never indexed)
// Both names must be added to the same project on the web host. Local development and preview URLs are left alone.
const MAIN_HOST = (process.env.SITE_HOST || "queenyskitchen.com").toLowerCase();
const ADMIN_HOST = (process.env.ADMIN_HOST || `admin.${MAIN_HOST}`).toLowerCase();

const hostOf = (req: NextRequest) => (req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "").split(",")[0].split(":")[0].toLowerCase();

export function proxy(req: NextRequest) {
  const host = hostOf(req);
  const { pathname } = req.nextUrl;

  if (host === ADMIN_HOST) {
    // The admin address opens straight into the dashboard (or the sign-in page when there is no session).
    if (pathname === "/") {
      const url = req.nextUrl.clone();
      url.pathname = "/dashboard";
      return NextResponse.redirect(url);
    }
  } else if (host === MAIN_HOST && (pathname === "/login" || pathname.startsWith("/dashboard"))) {
    // Staff pages live on the admin host; old bookmarks on the main domain follow along.
    return NextResponse.redirect(`https://${ADMIN_HOST}${pathname}${req.nextUrl.search}`);
  }

  // Optimistic redirect only: when the app runs on the Laravel backend, the dashboard needs a signed-in session.
  // The real authorization happens in the Laravel API on every request.
  if (pathname.startsWith("/dashboard") && process.env.LARAVEL_API_URL && !req.cookies.get("queenzy_token")) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url);
  }

  const res = NextResponse.next();
  if (host === ADMIN_HOST) res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}

// Everything except Next's own assets and static files.
export const config = { matcher: ["/((?!_next/|icons/|favicon.ico|sw.js|manifest.webmanifest|logo.webp).*)"] };
