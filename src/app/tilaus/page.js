"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/apiFetch";
import Logo, { Wordmark } from "@/components/Logo";
import { Panel, primaryBtn, sectionTitle, mutedText, errorText } from "@/components/ui";

export default function TilausPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function subscribe() {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch("/api/stripe/checkout", { method: "POST" });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error || "Tuntematon virhe");
      window.location.href = data.url;
    } catch (e) {
      setError("Tilauksen aloitus epäonnistui. Yritä uudelleen.");
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ maxWidth: 400, width: "100%", textAlign: "center" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
          <Logo size={64} />
          <Wordmark size={56} />
        </div>
        <div style={{ ...mutedText, marginTop: 8, marginBottom: 26 }}>
          WOD-generaattori, lokikirja, ennätykset sekä raportointi treenaamisen tueksi.
        </div>
        <Panel style={{ padding: 24 }}>
          <h1 style={{ ...sectionTitle, fontSize: 32, marginBottom: 8 }}>Tilaus</h1>
          <div style={{ ...mutedText, marginBottom: 22 }}>
            AI-toiminnot (WOD-generaattori, taulun tulkinta ja kehitysraportit) vaativat aktiivisen tilauksen.
          </div>
          <button
            className="bl-press"
            onClick={subscribe}
            disabled={loading}
            style={{ ...primaryBtn, fontSize: 20, width: "100%", opacity: loading ? 0.7 : 1, cursor: loading ? "wait" : "pointer" }}
          >
            {loading ? "ODOTA…" : "Tilaa BoksiLoki - 10€/kk"}
          </button>
          {error && <div style={{ ...errorText, marginTop: 12 }}>{error}</div>}
        </Panel>
        <div style={{ marginTop: 16 }}>
          <a href="/" style={{ display: "inline-block", lineHeight: "44px", fontSize: 14 }}>
            &larr; Takaisin
          </a>
        </div>
      </div>
    </div>
  );
}
