import { NextResponse } from "next/server";

// DEMOTILA ulkoasun kokeiluun esikatselussa ilman Google-kirjautumista.
// Päällä vain kun DEMO_MODE=1 JA ympäristö ei ole Vercelin tuotanto. Demotilassa kirjautuminen
// ohitetaan ja /api/*-kutsut saavat keksityn vastauksen: tietokantaa, Anthropicia tai Stripeä
// ei kutsuta lainkaan, eikä mitään tallenneta (lisäykset ja poistot eivät jää voimaan).
export function isDemoMode() {
  return process.env.DEMO_MODE === "1" && process.env.VERCEL_ENV !== "production";
}

const today = () => new Date().toISOString().slice(0, 10);

const workouts = [
  { id: "d1", date: "2026-12-30T00:00:00.000Z", desc: "Fran — 21-15-9 thruster + pull-up", result: "6:42", notes: "Kova veto.", avgHr: "164", sleepHrs: "7.5" },
  { id: "d2", date: "2026-12-28T00:00:00.000Z", desc: "Back squat 5x5 ja AMRAP 12 min: 10 wall ball, 10 burpee, 200 m juoksu", result: "6 krs + 12" },
  { id: "d3", date: "2026-12-22T00:00:00.000Z", desc: "EMOM 16 min: power clean + toes-to-bar", result: "60 kg" },
  { id: "d4", date: "2026-12-02T00:00:00.000Z", desc: "Kevyt palauttava soutu 30 min", result: "" },
];

const prs = {
  Takakyykky: {
    unit: "kg",
    history: [
      { id: "p1", date: "2026-06-01", value: "110" },
      { id: "p2", date: "2026-09-12", value: "117,5" },
      { id: "p3", date: "2026-12-10", value: "125" },
    ],
  },
  Fran: { unit: "aika", history: [{ id: "p4", date: "2026-12-30", value: "6:42" }] },
  "Strict pull-up": {
    unit: "toistoa",
    history: [
      { id: "p5", date: "2026-08-20", value: "8" },
      { id: "p6", date: "2026-11-15", value: "11" },
    ],
  },
};

const wod = {
  nimi: "Demo: Tiistain kipinä",
  alkulammittely: ["400 m soutu", "10 air squat", "10 PVC pass-through"],
  voimaosuus: ["Back squat 5x5 @ 75 %"],
  metcon: { muoto: "For Time", aikaraja: "12 min", liikkeet: ["21-15-9", "Thruster (42,5/30 kg)", "Pull-up"] },
  coach_cue: "Tämä on demotilan esimerkkitreeni — tekoälyä ei kutsuttu.",
};

const report = {
  currentCount: 14,
  previousCount: 11,
  yhteenveto: "Demoraportti: treenimäärä kasvoi ja voimatasot nousivat tasaisesti.",
  vahvuudet: "Kyykky ja metcon-kestävyys.",
  huomiot: "Yläkropan vetoliikkeitä vähän.",
  suositus: "Lisää 1–2 voimistelupainotteista treeniä viikossa.",
};

const json = (body, status = 200) => NextResponse.json(body, { status });

export function demoResponse(request) {
  const { pathname } = request.nextUrl;
  const method = request.method;

  // Kirjautumissivu ohjataan suoraan sovellukseen. NextAuthin omat reitit toimivat normaalisti.
  if (pathname === "/login") return NextResponse.redirect(new URL("/", request.url));
  if (!pathname.startsWith("/api/") || pathname.startsWith("/api/auth")) return NextResponse.next();

  if (pathname === "/api/workouts") return method === "GET" ? json({ workouts }) : json({ ok: true });
  if (pathname === "/api/prs" || pathname.startsWith("/api/prs/")) return method === "GET" ? json({ prs }) : json({ ok: true });
  if (pathname === "/api/usage") {
    return json({ usage: { wod: { used: 3, limit: 30 }, photo: { used: 1, limit: 10 }, report: { used: 0, limit: 5 } } });
  }
  if (pathname === "/api/account/health-consent") {
    return json({ healthConsentAt: method === "POST" ? new Date().toISOString() : null });
  }
  if (pathname === "/api/account") {
    if (method === "GET") return json({ account: { name: "Demo (testidata)", email: "demo@example.com", healthConsentAt: null } });
    return json({ error: "Demotilassa tiliä ei voi poistaa." }, 400);
  }
  if (pathname === "/api/wod" || pathname === "/api/wod-photo") return json({ wod: { ...wod, date: today() } });
  if (pathname === "/api/report") return json({ report });
  if (pathname === "/api/feedback") return json({ ok: true });
  return json({ error: "Ei käytettävissä demotilassa." }, 400);
}
