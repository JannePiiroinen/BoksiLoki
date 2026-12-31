"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { apiFetch } from "@/lib/apiFetch";
import { Modal, inputStyle, primaryBtn } from "@/components/ui";

const sectionStyle = { borderTop: "1px solid var(--line)", paddingTop: 16, marginTop: 16 };
const headingStyle = { fontSize: 11, color: "var(--chalk-dim)", textTransform: "uppercase", marginBottom: 8 };
const textStyle = { fontSize: 13, color: "var(--chalk-dim)", lineHeight: 1.5, marginBottom: 10 };
const outlineBtn = {
  background: "transparent",
  border: "1px solid var(--line)",
  color: "var(--chalk)",
  fontSize: 13,
  padding: "9px 14px",
  borderRadius: 3,
  cursor: "pointer",
};

export default function AccountSettings({ account, onRevokeHealthConsent, onClose }) {
  const [consentBusy, setConsentBusy] = useState(false);
  const [consentError, setConsentError] = useState(null);
  const [confirming, setConfirming] = useState(false);

  async function revoke() {
    setConsentBusy(true);
    setConsentError(await onRevokeHealthConsent());
    setConsentBusy(false);
  }

  if (confirming) return <DeleteAccountDialog onClose={() => setConfirming(false)} />;

  return (
    <Modal title="ASETUKSET" onClose={onClose}>
      <div style={headingStyle}>Tili</div>
      <div style={{ fontSize: 14, overflowWrap: "anywhere" }}>{account?.name || "—"}</div>
      <div style={{ ...textStyle, overflowWrap: "anywhere" }}>{account?.email}</div>
      <button onClick={() => signOut({ callbackUrl: "/login" })} style={outlineBtn}>
        Kirjaudu ulos
      </button>

      <div style={sectionStyle}>
        <div style={headingStyle}>Terveysmittarit</div>
        {account?.healthConsentAt ? (
          <>
            <div style={textStyle}>
              Suostumus annettu {new Date(account.healthConsentAt).toLocaleDateString("fi-FI")}. Jos perut sen, kentät piilotetaan eikä
              mittareita enää lähetetä tekoälylle. Aiemmin tallennettuja mittareita ei poisteta.
            </div>
            <button onClick={revoke} disabled={consentBusy} style={outlineBtn}>
              {consentBusy ? "Perutaan…" : "Peru suostumus"}
            </button>
          </>
        ) : (
          <div style={{ ...textStyle, marginBottom: 0 }}>
            Ei suostumusta. Voit antaa sen treenin kirjaamisen yhteydessä.
          </div>
        )}
        {consentError && <div style={{ color: "var(--red)", fontSize: 13, marginTop: 10 }}>{consentError}</div>}
      </div>

      <div style={sectionStyle}>
        <div style={headingStyle}>Omat tiedot</div>
        <a href="/api/account/export" download style={{ color: "var(--steel)", fontSize: 13 }}>
          Lataa tietoni
        </a>
      </div>

      <div style={sectionStyle}>
        <button onClick={() => setConfirming(true)} style={{ ...outlineBtn, color: "var(--red)" }}>
          Poista tilini ja tietoni
        </button>
      </div>
    </Modal>
  );
}

function DeleteAccountDialog({ onClose }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  async function remove() {
    setBusy(true);
    setError(null);
    try {
      const res = await apiFetch("/api/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm: text }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Tilin poisto epäonnistui. Yritä uudelleen.");
        setBusy(false);
        return;
      }
    } catch (e) {
      setError("Tilin poisto epäonnistui. Yritä uudelleen.");
      setBusy(false);
      return;
    }
    // Tili on jo poistettu. Vaikka uloskirjautuminen epäonnistuisi, vanha istunto ei enää kelpaa.
    await signOut({ callbackUrl: "/login" }).catch(() => {
      window.location.href = "/login";
    });
  }

  return (
    <Modal title="POISTA TILI" onClose={busy ? () => {} : onClose}>
      <div style={{ ...textStyle, color: "var(--chalk)" }}>
        Tämä poistaa kaikki treenisi, ennätyksesi ja palautteesi pysyvästi. Kirjoita POISTA vahvistaaksesi.
      </div>
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-label="Kirjoita POISTA"
        autoCapitalize="characters"
        autoComplete="off"
        style={{ ...inputStyle, fontSize: 16, marginBottom: 14 }}
      />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        <button
          onClick={remove}
          disabled={text !== "POISTA" || busy}
          style={{ ...primaryBtn, background: "var(--red)", opacity: text !== "POISTA" || busy ? 0.5 : 1 }}
        >
          {busy ? "POISTETAAN…" : "POISTA PYSYVÄSTI"}
        </button>
        <button onClick={onClose} disabled={busy} style={outlineBtn}>
          Peruuta
        </button>
      </div>
      {error && <div style={{ color: "var(--red)", fontSize: 13, marginTop: 12 }}>{error}</div>}
    </Modal>
  );
}
