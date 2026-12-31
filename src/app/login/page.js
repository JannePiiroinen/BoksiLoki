import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/currentUser";
import LoginButton from "./LoginButton";

export const metadata = {
  title: "Kirjaudu — BoksiLoki",
};

function safeCallbackUrl(value) {
  // Vain sivuston sisäiset polut
  return typeof value === "string" && /^\/(?![\/\\])/.test(value) ? value : "/";
}

export default async function LoginPage({ searchParams }) {
  const { callbackUrl: rawCallback, error } = await searchParams;
  const callbackUrl = safeCallbackUrl(rawCallback);

  // Tarkistetaan tietokannasta (ei pelkkää JWT:tä), jottei poistetun tilin istunto aiheuta ohjaussilmukkaa.
  const user = await getCurrentUser().catch(() => null);
  if (user) redirect(callbackUrl);

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ maxWidth: 380, width: "100%", textAlign: "center" }}>
        <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 42, fontWeight: 400, margin: 0 }}>
          BOKSI<span style={{ color: "var(--rust)" }}>LOKI</span>
        </h1>
        <div style={{ color: "var(--chalk-dim)", fontSize: 13, marginBottom: 24 }}>
          WOD-generaattori, lokikirja, ennätykset sekä raportointi treenaamisen tueksi.
        </div>
        <div style={{ background: "var(--bg2)", border: "1px solid var(--line)", borderRadius: 4, padding: 28 }}>
          <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, marginBottom: 16 }}>KIRJAUDU SISÄÄN</div>
          {error && (
            <div role="alert" style={{ color: "var(--red)", fontSize: 13, marginBottom: 14 }}>
              Kirjautuminen epäonnistui. Yritä uudelleen.
            </div>
          )}
          <LoginButton callbackUrl={callbackUrl} />
          <div style={{ color: "var(--chalk-dim)", fontSize: 12, marginTop: 14, lineHeight: 1.5 }}>
            Kirjautumalla hyväksyt{" "}
            <a href="/tietosuoja" style={{ color: "var(--steel)" }}>
              tietosuojaselosteen
            </a>
            .
          </div>
        </div>
      </div>
    </div>
  );
}
