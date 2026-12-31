"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/apiFetch";
import { Modal, inputStyle, primaryBtn, errorText } from "@/components/ui";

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
            // Alapalkin yläpuolelle; env() huomioi iPhonen alareunan eleviivan
            bottom: "calc(var(--tabbar-h, 0px) + 14px + env(safe-area-inset-bottom, 0px))",
            zIndex: 40,
            minHeight: 44,
            background: "var(--surface)",
            border: "2px solid var(--ink)",
            color: "var(--ink)",
            fontFamily: "var(--font-display)",
            fontWeight: 700,
            fontSize: 16,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            padding: "0 16px",
            borderRadius: 8,
            boxShadow: "3px 3px 0 var(--ink)",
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
              <div style={{ fontSize: 16, marginBottom: 18 }}>Kiitos palautteesta!</div>
              <button className="bl-press" onClick={close} style={primaryBtn}>SULJE</button>
            </>
          ) : (
            <>
              <label htmlFor="feedback-text" style={{ display: "block", fontSize: 15, fontWeight: 500, marginBottom: 10 }}>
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
              <button className="bl-press" onClick={send} disabled={!text.trim() || busy} style={{ ...primaryBtn, opacity: !text.trim() || busy ? 0.5 : 1 }}>
                {busy ? "LÄHETETÄÄN…" : "LÄHETÄ"}
              </button>
              {error && <div style={errorText}>{error}</div>}
            </>
          )}
        </Modal>
      )}
    </>
  );
}
