import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { isAuthDisabled } from "@/lib/authBypass";

// Next.js 16: middleware.js on nimeltään proxy.js (sama toiminta).
// Tämä on vain etuovi - jokainen API-reitti tarkistaa käyttäjän itse tietokannasta (getCurrentUser).
// Stripe-webhook tunnistetaan Stripen allekirjoituksella, ei istunnolla.
const PUBLIC_PATHS = ["/login", "/tietosuoja", "/api/auth", "/api/stripe/webhook"];

function isPublic(pathname) {
  return PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export async function proxy(request) {
  const { pathname, search } = request.nextUrl;
  // Kirjautuminen toistaiseksi pois käytöstä. Palautus: LOGIN_ENABLED = true tiedostossa lib/authBypass.js
  if (isAuthDisabled()) {
    if (pathname === "/login") return NextResponse.redirect(new URL("/", request.url));
    return NextResponse.next();
  }
  if (isPublic(pathname)) return NextResponse.next();

  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  if (token?.id) return NextResponse.next();

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Kirjaudu sisään" }, { status: 401 });
  }
  const loginUrl = new URL("/login", request.url);
  if (pathname !== "/") loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  // Staattiset tiedostot ja PWA-tiedostot (manifest, ikonit, service worker) ohitetaan kokonaan.
  matcher: [
    "/((?!_next/|icons/|favicon\\.ico$|manifest\\.json$|manifest\\.webmanifest$|sw\\.js$|service-worker\\.js$|robots\\.txt$).*)",
  ],
};
