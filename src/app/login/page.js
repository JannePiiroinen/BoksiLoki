import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/currentUser";
import LoginButton from "./LoginButton";
import Logo, { Wordmark } from "@/components/Logo";
import { Panel, sectionTitle, mutedText, errorText } from "@/components/ui";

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
      <div style={{ maxWidth: 400, width: "100%", textAlign: "center" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
          <Logo size={64} />
          <Wordmark as="h1" size={56} />
        </div>
        <div style={{ ...mutedText, marginTop: 8, marginBottom: 26 }}>
          WOD-generaattori, lokikirja, ennätykset sekä raportointi treenaamisen tueksi.
        </div>
        <Panel style={{ padding: 24, textAlign: "left" }}>
          <h2 style={{ ...sectionTitle, textAlign: "center" }}>Kirjaudu sisään</h2>
          {error && (
            <div role="alert" style={{ ...errorText, marginTop: 0, marginBottom: 14, textAlign: "center" }}>
              Kirjautuminen epäonnistui. Yritä uudelleen.
            </div>
          )}
          <LoginButton callbackUrl={callbackUrl} />
          <div style={{ ...mutedText, fontSize: 13, marginTop: 16, textAlign: "center" }}>
            Kirjautumalla hyväksyt{" "}
            <a href="/tietosuoja" style={{ color: "var(--ink)", fontWeight: 600 }}>
              tietosuojaselosteen
            </a>
            .
          </div>
        </Panel>
      </div>
    </div>
  );
}
