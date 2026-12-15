// Picks English or Hebrew for visitors who open the main pages.
//
// Cloudflare runs this only for "/" and "/privacy" (see run_worker_first in
// wrangler.jsonc). Every other file, including the Hebrew pages under /he/,
// is served straight from public/ without running this code.
//
// The order of the checks:
//   1. ?lang=en or ?lang=he (the language switch in the nav): remember the
//      choice in a cookie and go to that language's page.
//   2. A saved choice in the sorty-lang cookie.
//   3. No choice yet: visitors in Israel get Hebrew, everyone else English.

const HEBREW_PAGE = {
  "/": "/he/",
  "/privacy": "/he/privacy",
};

const COOKIE = "sorty-lang";
const ONE_YEAR = 60 * 60 * 24 * 365;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const hebrewPath = HEBREW_PAGE[url.pathname];
    if (!hebrewPath) return env.ASSETS.fetch(request);

    const asked = url.searchParams.get("lang");
    if (asked === "en" || asked === "he") {
      url.searchParams.delete("lang");
      const target = new URL(asked === "he" ? hebrewPath : url.pathname, url);
      target.search = url.search;
      return redirect(target, `${COOKIE}=${asked}; Path=/; Max-Age=${ONE_YEAR}; SameSite=Lax; Secure`);
    }

    const saved = readCookie(request.headers.get("Cookie"), COOKIE);
    const lang = saved === "en" || saved === "he" ? saved : request.cf?.country === "IL" ? "he" : "en";

    if (lang === "he") {
      const target = new URL(hebrewPath, url);
      target.search = url.search;
      return redirect(target);
    }
    return env.ASSETS.fetch(request);
  },
};

function redirect(location, cookie) {
  const headers = new Headers({
    Location: location.pathname + location.search,
    // The answer depends on the visitor, so no cache may keep it.
    "Cache-Control": "private, no-store",
  });
  if (cookie) headers.append("Set-Cookie", cookie);
  return new Response(null, { status: 302, headers });
}

function readCookie(header, name) {
  if (!header) return null;
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=");
  }
  return null;
}
