export const inputStyle = {
  width: "100%",
  minWidth: 0,
  boxSizing: "border-box",
  background: "#171a18",
  border: "1px solid var(--line)",
  borderRadius: 3,
  color: "var(--chalk)",
  padding: "9px 10px",
  fontSize: 13,
};

export const primaryBtn = {
  fontFamily: "'Bebas Neue', sans-serif",
  fontSize: 18,
  letterSpacing: "0.05em",
  padding: "9px 20px",
  background: "var(--rust)",
  color: "var(--bg)",
  border: "none",
  borderRadius: 3,
  cursor: "pointer",
};

export function Panel({ children, style, onClick }) {
  return (
    <div onClick={onClick} style={{ background: "var(--bg2)", border: "1px solid var(--line)", borderRadius: 4, ...style }}>
      {children}
    </div>
  );
}

export function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: "var(--chalk-dim)", marginBottom: 6, textTransform: "uppercase" }}>
        {label}
      </div>
      {children}
    </div>
  );
}

// Himmennetty tausta + keskitetty paneeli. Sulkeutuu taustaa klikkaamalla.
export function Modal({ title, onClose, children, zIndex = 70 }) {
  return (
    <div
      onClick={onClose}
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, zIndex }}
    >
      <div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()} style={{ maxWidth: 440, width: "100%" }}>
        <Panel style={{ padding: 24, background: "var(--bg3)", maxHeight: "85vh", overflowY: "auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
            <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 24 }}>{title}</div>
            <button
              onClick={onClose}
              aria-label="Sulje"
              style={{ background: "transparent", border: "none", color: "var(--chalk-dim)", fontSize: 18, cursor: "pointer", lineHeight: 1 }}
            >
              ✕
            </button>
          </div>
          {children}
        </Panel>
      </div>
    </div>
  );
}
