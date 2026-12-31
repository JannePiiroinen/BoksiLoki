"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/apiFetch";
import { Modal, inputStyle, primaryBtn } from "@/components/ui";

const MAX_LENGTH = 2000;

export default function FeedbackButton({ page }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(null);

  function close() {
    setOpen(false);
    setSent(false);
    setError(null);
  }

  async function send() {
    if (!text.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await apiFetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, page }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Palautteen lähetys epäonnistui. Yritä uudelleen.");
        return;
      }
      setText("");
      setSent(true);
    } catch (e) {
      setError("Palautteen lähetys epäonnistui. Yritä uudelleen.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          style={{
            position: "fixed",
            right: 16,
            // env() nostaa napin iPhonen alareunan eleviivan yläpuolelle
            bottom: "calc(16px + env(safe-area-inset-bottom, 0px))",
            zIndex: 40,
            background: "var(--bg3)",
            border: "1px solid var(--steel)",
            color: "var(--chalk)",
            fontSize: 13,
            padding: "9px 16px",
            borderRadius: 999,
            boxShadow: "0 2px 8px rgba(0,0,0,0.4)",
            cursor: "pointer",
          }}
        >
          Palaute
        </button>
      )}
      {open && (
        <Modal title="PALAUTE" onClose={close}>
          {sent ? (
            <>
              <div style={{ fontSize: 14, marginBottom: 16 }}>Kiitos palautteesta!</div>
              <button onClick={close} style={primaryBtn}>SULJE</button>
            </>
          ) : (
            <>
              <label htmlFor="feedback-text" style={{ display: "block", fontSize: 14, marginBottom: 10 }}>
                Mikä ärsytti tai puuttui? Tai mikä toimi hyvin?
              </label>
              <textarea
                id="feedback-text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={5}
                maxLength={MAX_LENGTH}
                style={{ ...inputStyle, fontSize: 16, fontFamily: "inherit", resize: "vertical", marginBottom: 12 }}
              />
              <button onClick={send} disabled={!text.trim() || busy} style={{ ...primaryBtn, opacity: !text.trim() || busy ? 0.5 : 1 }}>
                {busy ? "LÄHETETÄÄN…" : "LÄHETÄ"}
              </button>
              {error && <div style={{ color: "var(--red)", fontSize: 13, marginTop: 10 }}>{error}</div>}
            </>
          )}
        </Modal>
      )}
    </>
  );
}
