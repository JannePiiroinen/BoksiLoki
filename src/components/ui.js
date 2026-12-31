// Yhteiset ulkoasun palikat (ulkoasu B "Kalkkitaulu"). Värit tulevat CSS-muuttujista (globals.css).

export const displayFont = "var(--font-display)";

export const inputStyle = {
  width: "100%",
  minWidth: 0,
  minHeight: 44,
  boxSizing: "border-box",
  background: "var(--surface)",
  border: "2px solid var(--ink)",
  borderRadius: 8,
  color: "var(--ink)",
  padding: "9px 12px",
  // 16px estää iOS:n automaattisen zoomauksen kenttään siirryttäessä
  fontSize: 16,
};

export const primaryBtn = {
  fontFamily: displayFont,
  fontWeight: 800,
  fontSize: 22,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  lineHeight: 1,
  minHeight: 56,
  padding: "0 24px",
  background: "var(--accent)",
  color: "var(--on-accent)",
  border: "2px solid var(--ink)",
  borderRadius: 10,
  boxShadow: "4px 4px 0 var(--ink)",
  cursor: "pointer",
};

export const secondaryBtn = {
  fontFamily: displayFont,
  fontWeight: 700,
  fontSize: 18,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  lineHeight: 1,
  minHeight: 48,
  padding: "0 18px",
  background: "var(--surface)",
  color: "var(--ink)",
  border: "2px solid var(--ink)",
  borderRadius: 10,
  cursor: "pointer",
};

// Pieni tekstinappi (Muokkaa / Poista / Asetukset). Kosketusalue silti vähintään 44px.
export const textBtn = {
  fontFamily: displayFont,
  fontWeight: 700,
  fontSize: 15,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  minHeight: 44,
  minWidth: 44,
  padding: "0 8px",
  background: "transparent",
  border: "none",
  color: "var(--ink)",
  textDecoration: "underline",
  textDecorationThickness: 2,
  textUnderlineOffset: 4,
  cursor: "pointer",
};

export const closeBtn = {
  width: 44,
  height: 44,
  flexShrink: 0,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  background: "var(--surface)",
  border: "2px solid var(--ink)",
  borderRadius: 8,
  color: "var(--ink)",
  fontSize: 18,
  fontWeight: 600,
  lineHeight: 1,
  cursor: "pointer",
};

export const sectionTitle = {
  fontFamily: displayFont,
  fontWeight: 800,
  fontSize: 26,
  lineHeight: 1.05,
  letterSpacing: "0.01em",
  textTransform: "uppercase",
  margin: "0 0 14px",
};

export const labelStyle = {
  fontFamily: displayFont,
  fontWeight: 700,
  fontSize: 14,
  letterSpacing: "0.1em",
  textTransform: "uppercase",
  color: "var(--muted)",
};

export const mutedText = { color: "var(--muted)", fontSize: 14, lineHeight: 1.5 };

export const errorText = { color: "var(--danger)", fontSize: 14, fontWeight: 600, marginTop: 10 };

export const dashedDivider = { borderTop: "2px dashed var(--ink)" };

export function Panel({ children, style, onClick, ...rest }) {
  return (
    <div
      onClick={onClick}
      style={{
        background: "var(--surface)",
        border: "2px solid var(--ink)",
        borderRadius: 10,
        boxShadow: "5px 5px 0 var(--ink)",
        padding: 18,
        ...style,
      }}
      {...rest}
    >
      {children}
    </div>
  );
}

export function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ ...labelStyle, marginBottom: 8 }}>{label}</div>
      {children}
    </div>
  );
}

export function Chip({ children, style }) {
  return (
    <span
      style={{
        display: "inline-block",
        background: "var(--accent)",
        color: "var(--on-accent)",
        borderRadius: 4,
        padding: "3px 8px 2px",
        fontFamily: displayFont,
        fontWeight: 700,
        fontSize: 14,
        lineHeight: 1.2,
        letterSpacing: "0.12em",
        textTransform: "uppercase",
        ...style,
      }}
    >
      {children}
    </span>
  );
}

// Valintanappi (esim. Painopiste, Kesto). Valittu = mustetäyttö.
export function Pill({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      style={{
        fontFamily: displayFont,
        fontWeight: 700,
        fontSize: 16,
        letterSpacing: "0.05em",
        textTransform: "uppercase",
        minHeight: 44,
        padding: "0 14px",
        marginRight: 8,
        marginBottom: 8,
        borderRadius: 8,
        border: "2px solid var(--ink)",
        background: active ? "var(--ink)" : "var(--surface)",
        color: active ? "var(--paper)" : "var(--ink)",
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  );
}

// Segmentoitu valinta (AI / Käsin / Kuva).
export function Segmented({ options, value, onChange, label }) {
  return (
    <div
      role="group"
      aria-label={label}
      style={{ display: "flex", border: "2px solid var(--ink)", borderRadius: 8, overflow: "hidden", marginBottom: 20 }}
    >
      {options.map((o, i) => {
        const active = o.key === value;
        return (
          <button
            key={o.key}
            onClick={() => onChange(o.key)}
            aria-pressed={active}
            style={{
              flex: "1 1 0",
              minWidth: 0,
              height: 44,
              border: "none",
              borderLeft: i === 0 ? "none" : "2px solid var(--ink)",
              background: active ? "var(--ink)" : "transparent",
              color: active ? "var(--paper)" : "var(--ink)",
              fontFamily: displayFont,
              fontWeight: 700,
              fontSize: 18,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              cursor: "pointer",
            }}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

// Päivämäärälaatta 44×44: kuukaudenpäivä isolla, kuukausi pienellä. Koko päivämäärä ruudunlukijalle.
const MONTHS = ["TAM", "HEL", "MAA", "HUH", "TOU", "KES", "HEI", "ELO", "SYY", "LOK", "MAR", "JOU"];

export function DateTile({ date }) {
  // date: "YYYY-MM-DD" tai Date
  const iso = typeof date === "string" ? date.slice(0, 10) : new Date(date).toISOString().slice(0, 10);
  const [y, m, d] = iso.split("-").map(Number);
  return (
    <div
      style={{
        width: 44,
        height: 44,
        flexShrink: 0,
        border: "2px solid var(--ink)",
        borderRadius: 8,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--surface)",
        fontFamily: displayFont,
        lineHeight: 1,
      }}
    >
      <span aria-hidden="true" style={{ fontWeight: 800, fontSize: 20 }}>{d}</span>
      <span aria-hidden="true" style={{ fontWeight: 700, fontSize: 11, letterSpacing: "0.06em" }}>{MONTHS[m - 1] || ""}</span>
      <span className="bl-sr-only">{`${d}.${m}.${y}`}</span>
    </div>
  );
}

// Himmennetty tausta + keskitetty paneeli. Sulkeutuu taustaa klikkaamalla.
export function Modal({ title, onClose, children, zIndex = 70, maxWidth = 440 }) {
  return (
    <div
      onClick={onClose}
      style={{ position: "fixed", inset: 0, background: "var(--backdrop)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, zIndex }}
    >
      <div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()} style={{ maxWidth, width: "100%" }}>
        <Panel style={{ padding: 22, maxHeight: "85vh", overflowY: "auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 14 }}>
            <div style={{ ...sectionTitle, fontSize: 30, margin: 0, paddingTop: 4 }}>{title}</div>
            <button onClick={onClose} aria-label="Sulje" style={closeBtn}>
              ✕
            </button>
          </div>
          {children}
        </Panel>
      </div>
    </div>
  );
}
