// Logomerkki: oranssi pyöristetty neliö, keskellä tanko ja päädyissä levyt.
// Ilman titleä merkki on koriste (aria-hidden); titlen kanssa se on nimetty kuva.
export default function Logo({ size = 36, title, className, style }) {
  const labelled = Boolean(title);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className={className}
      style={{ display: "block", flexShrink: 0, ...style }}
      role={labelled ? "img" : undefined}
      aria-label={labelled ? title : undefined}
      aria-hidden={labelled ? undefined : true}
      focusable="false"
    >
      <rect
        x="1"
        y="1"
        width="46"
        height="46"
        rx="11"
        fill="var(--accent)"
        stroke="var(--ink)"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
      <g stroke="var(--paper)" strokeWidth="2.5" strokeLinecap="round" fill="none">
        {/* tanko */}
        <line x1="6.5" y1="24" x2="41.5" y2="24" />
        {/* isot levyt */}
        <line x1="15" y1="14" x2="15" y2="34" />
        <line x1="33" y1="14" x2="33" y2="34" />
        {/* pienet levyt */}
        <line x1="10.5" y1="18" x2="10.5" y2="30" />
        <line x1="37.5" y1="18" x2="37.5" y2="30" />
      </g>
    </svg>
  );
}

// Sanamerkki: BOKSI musteella, LOKI oranssilla (logon käyttö, ei leipätekstiä).
export function Wordmark({ size = 26, as: Tag = "span", style }) {
  return (
    <Tag
      style={{
        fontFamily: "var(--font-display)",
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1,
        letterSpacing: "0.01em",
        textTransform: "uppercase",
        color: "var(--ink)",
        margin: 0,
        ...style,
      }}
    >
      BOKSI<span style={{ color: "var(--accent)" }}>LOKI</span>
    </Tag>
  );
}
