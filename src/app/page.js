"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { signOut } from "next-auth/react";
import { LineChart, Line, ResponsiveContainer } from "recharts";
import { apiFetch } from "@/lib/apiFetch";
import {
  Panel,
  Field,
  Pill,
  Segmented,
  Chip,
  DateTile,
  Modal,
  inputStyle,
  primaryBtn,
  secondaryBtn,
  textBtn,
  sectionTitle,
  labelStyle,
  mutedText,
  errorText,
  dashedDivider,
  displayFont,
} from "@/components/ui";
import Logo, { Wordmark } from "@/components/Logo";
import AccountSettings from "@/components/AccountSettings";
import FeedbackButton from "@/components/FeedbackButton";

const wodFormats = [
  { term: "For Time", desc: "Suorita liikkeet/kierrokset mahdollisimman nopeasti, mitataan aika. Klassinen \"kuka on nopein\" -formaatti (esim. Fran)." },
  { term: "AMRAP (As Many Rounds/Reps As Possible)", desc: "Tee mahdollisimman monta kierrosta (tai toistoa) annetussa ajassa, esim. \"AMRAP 12 min\". Mittarina on kierrosmäärä, ei aika." },
  { term: "EMOM (Every Minute On the Minute)", desc: "Uusi liikesarja alkaa joka minuutin alussa. Jos ehdit ennen minuutin loppua, lepäät jäljelle jäävän ajan. Testaa sekä suoritustehoa että palautumista." },
  { term: "E2MOM (Every 2 Minutes On the Minute)", desc: "Kuten EMOM, mutta uusi sarja alkaa kahden minuutin välein, esim. \"E2MOM 10 min: 3 power clean\" = 5 sarjaa. Pidempi aikaikkuna sallii raskaammat painot tai isommat sarjat. Samalla logiikalla E3MOM, E4MOM jne. Kirjoitetaan myös muodossa \"Every 2:00\"." },
  { term: "RFT (Rounds For Time)", desc: "Sama kuin For Time, mutta korostaa nimenomaan kierrosten määrää, esim. \"5 RFT: 10 pull-up, 15 push-up\"." },
  { term: "Tabata", desc: "20 sekuntia täysillä, 10 sekuntia lepoa, toistetaan 8 kierrosta (yhteensä 4 min) per liike. Alunperin tutkimusprotokolla, otettu CrossFitin käyttöön." },
  { term: "Chipper", desc: "Pitkä lista erilaisia liikkeitä, jotka suoritetaan kerran läpi järjestyksessä (ei kierroksia), usein isoilla toistomäärillä. \"Chippaat\" listaa läpi." },
  { term: "Ladder (tikapuut)", desc: "Toistomäärä nousee tai laskee joka kierroksella, esim. 1-2-3-4-5... tai päinvastoin. Nouseva/laskeva ladder." },
  { term: "Death By", desc: "Aloitat yhdellä toistolla minuutissa, joka minuutti lisäät yhden toiston (2, 3, 4...), kunnes et enää ehdi annetussa minuutissa — silloin treeni päättyy. Testaa kestävyyttä äärirajoille." },
  { term: "Interval / Rest-based", desc: "Esim. \"3 rounds, rest 2 min between\" — kierrokset erotettu kiinteillä lepotauoilla, ei jatkuva suoritus." },
  { term: "Strength/Skill work", desc: "Ei varsinainen \"metcon\"-formaatti, mutta osa WOD-rakennetta. Esim. \"5x5 back squat\" — sarjat x toistot kiinteällä painolla, keskittyy voimaan/tekniikkaan ennen metconia." },
  { term: "Partner WOD", desc: "Kaksi urheilijaa jakavat työn (esim. vuorotellen, tai toinen tekee liikettä A kun toinen liikettä B)." },
];

const movementAbbreviations = [
  { term: "DU / SU", desc: "Double-under / single-under. DU:ssa hyppynaru kiertää kahdesti jalkojen ali yhden hypyn aikana, SU on tavallinen naruhyppy." },
  { term: "KBS", desc: "Kettlebell swing. Russian-versiossa kuula nousee silmien korkeudelle, American-versiossa pään yli." },
  { term: "T2B / TTB", desc: "Toes-to-bar: roikunnasta varpaat tankoon." },
  { term: "K2E", desc: "Knees-to-elbows: roikunnasta polvet kyynärpäihin, T2B:n kevyempi versio." },
  { term: "C2B", desc: "Chest-to-bar pull-up: leuanveto, jossa rinta osuu tankoon." },
  { term: "HSPU / HSW", desc: "Handstand push-up (käsinseisontapunnerrus, yleensä seinää vasten) / handstand walk (käsilläkävely)." },
  { term: "MU / BMU / RMU", desc: "Muscle-up: veto ja punnerrus yhdessä liikkeessä tangon (BMU) tai renkaiden (RMU) päälle." },
  { term: "WB", desc: "Wall ball: kuntopallo heitetään kyykystä seinässä olevaan maaliin." },
  { term: "BJ / BJO / BBJO", desc: "Box jump / box jump over (laatikon yli) / burpee box jump over (burpee + hyppy laatikon yli)." },
  { term: "OHS", desc: "Overhead squat: kyykky tanko suorin käsin pään yläpuolella." },
  { term: "FS / BS", desc: "Front squat (tanko edessä hartioilla) / back squat (tanko selässä)." },
  { term: "DL / SDHP", desc: "Deadlift (maastaveto) / sumo deadlift high pull (leveä maastaveto + veto leukaan)." },
  { term: "C&J / PC / SC", desc: "Clean and jerk / power clean (rinnalleveto ilman täyttä kyykkyä) / squat clean (täyteen kyykkyyn)." },
  { term: "SN / PSN", desc: "Snatch (tempaus) / power snatch (tempaus ilman täyttä kyykkyä)." },
  { term: "S2OH / G2OH", desc: "Shoulder-to-overhead (hartioilta pään yli, tekniikka vapaa: press, push press tai jerk) / ground-to-overhead (lattialta pään yli)." },
  { term: "GHD", desc: "Glute-ham developer -laite, jolla tehdään esim. GHD sit-up ja selän ojennukset." },
  { term: "KB / DB", desc: "Kettlebell (kahvakuula) / dumbbell (käsipaino)." },
  { term: "Cal", desc: "Kalorit soutulaitteella, assault bikella tai SkiErgillä, esim. \"15 cal row\"." },
  { term: "43/30 kg", desc: "Kaksi painoa kauttaviivalla: ensimmäinen on miesten, jälkimmäinen naisten ohjepaino." },
  { term: "RX / Scaled", desc: "RX = treeni ohjelmoiduilla painoilla ja liikkeillä, Scaled = kevennetty versio." },
  { term: "1RM / PR", desc: "1RM = yhden toiston maksimi, PR = henkilökohtainen ennätys." },
];

function resizeImageFile(file, maxDim = 1600, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const scale = maxDim / Math.max(width, height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      canvas.getContext("2d").drawImage(img, 0, 0, width, height);
      URL.revokeObjectURL(url);
      const dataUrl = canvas.toDataURL("image/jpeg", quality);
      resolve({ dataUrl, base64: dataUrl.split(",")[1], mediaType: "image/jpeg" });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Kuvan lataus epäonnistui"));
    };
    img.src = url;
  });
}

// 429 (käyttöraja) ja 413 (liian suuri kuva) -virheiden teksti näytetään käyttäjälle sellaisenaan.
// 413 voi tulla myös Vercelistä ilman JSON-runkoa, joten varateksti tarvitaan.
function userFacingError(res, data) {
  if (res.status === 429) return data?.error || "Käyttöraja täynnä. Yritä myöhemmin uudelleen.";
  if (res.status === 413) return data?.error || "Kuva on liian suuri";
  return null;
}

function GlossaryPanel({ title, teaser, items }) {
  const [open, setOpen] = useState(false);
  return (
    <Panel style={{ marginTop: 22 }}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        style={{
          display: "flex",
          width: "100%",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          minHeight: 44,
          padding: 0,
          background: "transparent",
          border: "none",
          cursor: "pointer",
          textAlign: "left",
        }}
      >
        <span style={{ ...sectionTitle, fontSize: 24, margin: 0 }}>{title}</span>
        <span aria-hidden="true" style={{ fontFamily: displayFont, fontWeight: 800, fontSize: 30, lineHeight: 1 }}>
          {open ? "−" : "+"}
        </span>
      </button>
      {!open && <div style={{ ...mutedText, marginTop: 4 }}>{teaser}</div>}
      {open && (
        <div style={{ ...dashedDivider, marginTop: 12, paddingTop: 14 }}>
          {items.map((f) => (
            <div key={f.term} style={{ marginBottom: 14 }}>
              <div style={{ fontFamily: displayFont, fontWeight: 700, fontSize: 18, letterSpacing: "0.02em", marginBottom: 2 }}>{f.term}</div>
              <div style={mutedText}>{f.desc}</div>
            </div>
          ))}
        </div>
      )}
    </Panel>
  );
}

function UsageNote({ usage }) {
  if (!usage) return null;
  return (
    <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 14 }}>
      Käytetty tässä kuussa: {usage.used} / {usage.limit}
    </div>
  );
}

function parseMinutesToSeconds(text) {
  if (!text || typeof text !== "string") return null;
  const match = text.match(/(\d+)\s*min/i);
  if (!match) return null;
  const minutes = parseInt(match[1], 10);
  return minutes > 0 ? minutes * 60 : null;
}

function parseCustomIntervalSeconds(text) {
  if (!text) return 0;
  const trimmed = String(text).trim();
  const mmss = trimmed.match(/^(\d+):(\d{1,2})$/);
  if (mmss) {
    const minutes = parseInt(mmss[1], 10);
    const seconds = parseInt(mmss[2], 10);
    return minutes * 60 + seconds;
  }
  const mins = parseFloat(trimmed.replace(",", "."));
  return mins > 0 ? Math.round(mins * 60) : 0;
}

function formatTime(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

// iOS:n WebKit-moottori (Safari ja kaikki iPhone-selaimet, myös Chrome) ei aina tottele
// width/min-width -määrityksiä input[type=date]:lle natiivin ulkoasun kanssa, jolloin kenttä
// ylileveä. -webkit-appearance: none poistaa natiivin renderöinnin, jolloin CSS-leveys pätee.
const dateInputStyle = {
  ...inputStyle,
  WebkitAppearance: "none",
  appearance: "none",
};

// Terveysmittarien (syke/HRV/uni) käsittely vaatii GDPR:n mukaisen nimenomaisen suostumuksen,
// koska niitä lähetetään tekoälyn (Anthropic, Yhdysvallat) käsiteltäväksi. Suostumus tallennetaan
// tilille (User.healthConsentAt) ja palvelin tarkistaa sen. Peruutus tehdään asetuksissa.
function HealthConsentCheckbox({ onAccept, error }) {
  return (
    <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 13, lineHeight: 1.5, color: "var(--muted)", marginBottom: 12, cursor: "pointer" }}>
      <input
        type="checkbox"
        checked={false}
        onChange={onAccept}
        style={{ marginTop: 0, flexShrink: 0 }}
      />
      <span>
        Annan suostumukseni siihen, että syöttämäni terveysmittarit (esim. syke, HRV, uni) tallennetaan palveluun ja
        lähetetään tekoälyn käsiteltäväksi treeniehdotusten ja raporttien tuottamista varten. Tekoälyn käsittely
        tapahtuu Yhdysvalloissa. Voin peruuttaa suostumuksen milloin tahansa.{" "}
        <a href="/tietosuoja" target="_blank" rel="noopener noreferrer" style={{ color: "var(--ink)", fontWeight: 600 }}>
          Lue tietosuojaseloste.
        </a>
        {error && <span style={{ ...errorText, display: "block", marginTop: 6 }}>{error}</span>}
      </span>
    </label>
  );
}

// Toistokaava kuten "21-15-9" näytetään isona korostusnumerona.
const REP_SCHEME = /^\s*\d+(\s*[-–]\s*\d+)+\s*$/;

function WodLines({ value, fontSize = 15 }) {
  if (!value) return null;
  const lines = Array.isArray(value) ? value : [value];
  return (
    <div style={{ fontSize, lineHeight: 1.45 }}>
      {lines.map((line, i) => {
        const isHeading = typeof line === "string" && line.trim().endsWith(":");
        if (isHeading) {
          return (
            <div
              key={i}
              style={{
                fontFamily: displayFont,
                fontWeight: 700,
                fontSize: 17,
                letterSpacing: "0.04em",
                textTransform: "uppercase",
                marginTop: i === 0 ? 0 : 10,
                marginBottom: 4,
              }}
            >
              {line}
            </div>
          );
        }
        if (typeof line === "string" && REP_SCHEME.test(line)) {
          return (
            <div
              key={i}
              style={{ fontFamily: displayFont, fontWeight: 800, fontSize: 34, lineHeight: 1.05, letterSpacing: "0.02em", color: "var(--accent)", margin: "4px 0 6px" }}
            >
              {line.trim()}
            </div>
          );
        }
        return (
          <div key={i} style={{ display: "flex", gap: 10, marginBottom: 4, paddingLeft: 2 }}>
            <span aria-hidden="true" style={{ fontWeight: 600 }}>•</span>
            <span style={{ fontWeight: 500 }}>{line}</span>
          </div>
        );
      })}
    </div>
  );
}

function WodSection({ label, children }) {
  return (
    <div style={{ ...dashedDivider, paddingTop: 12, marginBottom: 14 }}>
      <div style={{ ...labelStyle, marginBottom: 6 }}>{label}</div>
      {children}
    </div>
  );
}

function WodCard({ wod, warning, onSave, saveLabel = "Tallenna lokiin", onOpenTimer, children }) {
  const metconInfo = [wod.metcon?.muoto, wod.metcon?.aikaraja ? `(${wod.metcon.aikaraja})` : ""].filter(Boolean).join(" ");
  return (
    <Panel>
      <div style={{ ...sectionTitle, fontSize: 34, lineHeight: 1, marginBottom: 14 }}>{wod.nimi || "Treeni"}</div>
      {wod.alkulammittely && (
        <WodSection label="Alkulämmittely">
          <WodLines value={wod.alkulammittely} />
        </WodSection>
      )}
      {wod.voimaosuus && (
        <WodSection label="Voimaosuus">
          <WodLines value={wod.voimaosuus} />
        </WodSection>
      )}
      {wod.metcon?.liikkeet && (
        <div style={{ ...dashedDivider, paddingTop: 12, marginBottom: 14 }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, marginBottom: 8 }}>
            <Chip>Metcon</Chip>
            {metconInfo && (
              <span style={{ fontFamily: displayFont, fontWeight: 700, fontSize: 18, letterSpacing: "0.04em", textTransform: "uppercase" }}>
                {metconInfo}
              </span>
            )}
          </div>
          <WodLines value={wod.metcon.liikkeet} fontSize={16} />
        </div>
      )}
      {wod.metcon?.liikkeet && onOpenTimer && (
        <button onClick={onOpenTimer} style={{ ...secondaryBtn, marginBottom: 14 }}>
          Käynnistä ajastin
        </button>
      )}
      {wod.coach_cue && <div style={{ fontSize: 14, lineHeight: 1.5, color: "var(--muted)", fontStyle: "italic" }}>Vinkki: {wod.coach_cue}</div>}
      {warning && (
        <div style={{ color: "var(--danger)", fontWeight: 600, fontSize: 14, marginTop: 14, padding: "10px 12px", border: "2px solid var(--danger)", borderRadius: 8 }}>
          {warning}
        </div>
      )}
      {children}
      <div style={{ ...dashedDivider, marginTop: 18, paddingTop: 18 }}>
        <button className="bl-press" onClick={onSave} style={primaryBtn}>
          {saveLabel}
        </button>
      </div>
    </Panel>
  );
}

function TimerModal({ wod, onClose }) {
  const parsedSeconds = parseMinutesToSeconds(wod?.metcon?.aikaraja);
  const [totalSeconds, setTotalSeconds] = useState(parsedSeconds);
  const [remaining, setRemaining] = useState(parsedSeconds || 0);
  const [running, setRunning] = useState(false);
  const [manualMinutes, setManualMinutes] = useState("");
  const [beepChoice, setBeepChoice] = useState("none");
  const [customBeepMinutes, setCustomBeepMinutes] = useState("");
  const audioCtxRef = useRef(null);

  const beepSeconds =
    beepChoice === "custom" ? parseCustomIntervalSeconds(customBeepMinutes) : beepChoice === "none" ? 0 : Number(beepChoice) * 60;

  function ensureAudio() {
    if (typeof window === "undefined") return null;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtxRef.current) audioCtxRef.current = new Ctx();
    if (audioCtxRef.current.state === "suspended") audioCtxRef.current.resume();
    return audioCtxRef.current;
  }

  function playTone(freq, durationMs) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationMs / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durationMs / 1000 + 0.03);
  }

  function playEndSound() {
    playTone(500, 300);
    setTimeout(() => playTone(500, 300), 400);
  }

  const runningRef = useRef(running);
  const beepSecondsRef = useRef(beepSeconds);
  const remainingRef = useRef(remaining);
  useEffect(() => {
    runningRef.current = running;
  }, [running]);
  useEffect(() => {
    beepSecondsRef.current = beepSeconds;
  }, [beepSeconds]);
  useEffect(() => {
    remainingRef.current = remaining;
  }, [remaining]);

  useEffect(() => {
    const id = setInterval(() => {
      if (!runningRef.current) return;
      // Side effects (audio) live here in the plain interval callback, not in a
      // setState updater - React Strict Mode double-invokes updater functions in
      // dev, which would otherwise double-fire the beep/end sound.
      const next = remainingRef.current - 1;
      if (next <= 0) {
        remainingRef.current = 0;
        setRemaining(0);
        playEndSound();
        setRunning(false);
        return;
      }
      remainingRef.current = next;
      if (beepSecondsRef.current > 0 && next % beepSecondsRef.current === 0) {
        playTone(800, 200);
      }
      setRemaining(next);
    }, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleStart() {
    let duration = totalSeconds;
    if (!duration) {
      const mins = parseFloat(String(manualMinutes).replace(",", "."));
      if (!mins || mins <= 0) return;
      duration = Math.round(mins * 60);
      setTotalSeconds(duration);
    }
    ensureAudio();
    setRemaining((r) => (r <= 0 ? duration : r));
    setRunning(true);
  }

  function handleReset() {
    setRunning(false);
    setRemaining(totalSeconds || 0);
  }

  const isLow = totalSeconds != null && remaining <= 10;
  const finished = totalSeconds && remaining <= 0;

  return (
    <Modal title="AJASTIN" onClose={onClose} zIndex={60} maxWidth={400}>
      {totalSeconds == null && (
        <Field label="Kesto (min) — ei löytynyt automaattisesti WOD:sta">
          <input
            type="text"
            value={manualMinutes}
            onChange={(e) => setManualMinutes(e.target.value)}
            placeholder="esim. 12"
            style={inputStyle}
          />
        </Field>
      )}

      <div
        style={{
          fontFamily: displayFont,
          fontWeight: 800,
          fontSize: "min(104px, 26vw)",
          lineHeight: 1,
          fontVariantNumeric: "tabular-nums",
          textAlign: "center",
          color: isLow ? "var(--danger)" : "var(--ink)",
          margin: "8px 0 4px",
        }}
      >
        {formatTime(remaining)}
      </div>
      <div style={{ ...labelStyle, textAlign: "center", color: finished ? "var(--danger)" : "var(--muted)", marginBottom: 20 }}>
        {finished ? "AIKA LOPPUI" : "jäljellä"}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center", marginBottom: 22 }}>
        {!running ? (
          <button className="bl-press" onClick={handleStart} style={primaryBtn}>KÄYNNISTÄ</button>
        ) : (
          <button onClick={() => setRunning(false)} style={{ ...secondaryBtn, minHeight: 56, fontSize: 22 }}>
            PYSÄYTÄ
          </button>
        )}
        <button onClick={handleReset} style={{ ...secondaryBtn, minHeight: 56 }}>
          NOLLAA
        </button>
      </div>

      <div style={{ ...dashedDivider, paddingTop: 16 }}>
        <Field label="Äänimerkki joka">
          {[
            { key: "none", label: "Ei mitään" },
            { key: "1", label: "1 min" },
            { key: "2", label: "2 min" },
            { key: "3", label: "3 min" },
            { key: "custom", label: "Oma" },
          ].map((o) => (
            <Pill key={o.key} active={beepChoice === o.key} onClick={() => setBeepChoice(o.key)}>
              {o.label}
            </Pill>
          ))}
        </Field>
      </div>
      {beepChoice === "custom" && (
        <Field label="Äänimerkki joka (min tai mm:ss)">
          <input
            type="text"
            value={customBeepMinutes}
            onChange={(e) => setCustomBeepMinutes(e.target.value)}
            placeholder="esim. 5 tai 1:30"
            style={inputStyle}
          />
        </Field>
      )}

      <div style={{ color: "var(--muted)", fontSize: 13, lineHeight: 1.5, marginTop: 8, textAlign: "center" }}>
        Pidä näyttö pystyssä ajastimen aikana — puhelimen näytön sammuminen keskeyttää ajastimen taustalla useimmilla selaimilla.
      </div>
    </Modal>
  );
}

// ---------- Alapalkin välilehdet ----------
function TabIcon({ children }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}

const TABS = [
  {
    key: "plan",
    label: "Treeni",
    icon: <path d="M2.5 12h19M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5" />,
  },
  {
    key: "log",
    label: "Loki",
    icon: <path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01" />,
  },
  {
    key: "prs",
    label: "Ennätykset",
    icon: (
      <>
        <path d="M8 4h8v5a4 4 0 0 1-8 0V4z" />
        <path d="M16 5.5h3v1.5a3 3 0 0 1-3 3M8 5.5H5v1.5a3 3 0 0 0 3 3M12 13v4M8 20.5h8M9.5 17h5" />
      </>
    ),
  },
  {
    key: "report",
    label: "Raportti",
    icon: <path d="M4 20h16M7 16.5V11M12 16.5V5.5M17 16.5V8.5" />,
  },
];

const TAB_TITLES = { plan: "Treeni", log: "Loki", prs: "Ennätykset", report: "Raportti" };

function TabBar({ tab, onChange }) {
  return (
    <nav className="bl-tabbar" aria-label="Päävalikko">
      <div className="bl-tabbar-inner">
        {TABS.map((t) => (
          <button key={t.key} className="bl-tab" aria-current={tab === t.key ? "page" : undefined} onClick={() => onChange(t.key)}>
            <TabIcon>{t.icon}</TabIcon>
            {t.label}
          </button>
        ))}
      </div>
    </nav>
  );
}

// Päivämääräpilli yläkulmassa. Päivä lasketaan vasta selaimessa, ettei palvelimen aikavyöhyke näy.
function DatePill() {
  const [label, setLabel] = useState("");
  useEffect(() => {
    setLabel(new Date().toLocaleDateString("fi-FI", { weekday: "short", day: "numeric", month: "numeric" }));
  }, []);
  if (!label) return null;
  return (
    <div
      style={{
        flexShrink: 0,
        border: "2px solid var(--ink)",
        borderRadius: 6,
        padding: "5px 10px 4px",
        fontFamily: displayFont,
        fontWeight: 700,
        fontSize: 16,
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        lineHeight: 1.1,
        background: "var(--surface)",
      }}
    >
      {label}
    </div>
  );
}

// "2026-12-31..." -> "31.12.2026" ilman aikavyöhykesiirtymää
function formatIsoDate(iso) {
  const [y, m, d] = String(iso).slice(0, 10).split("-").map(Number);
  return `${d}.${m}.${y}`;
}

export default function Home() {
  const [tab, setTab] = useState("plan");
  const [workouts, setWorkouts] = useState([]);
  const [prs, setPrs] = useState({});
  const [loaded, setLoaded] = useState(false);

  const [planMode, setPlanMode] = useState("ai");

  const [focus, setFocus] = useState("Sekoitus");
  const [bodyPart, setBodyPart] = useState("Koko keho");
  const [duration, setDuration] = useState(45);
  const [level, setLevel] = useState("RX");
  const [equipment, setEquipment] = useState("Täysi varustus");
  const [wod, setWod] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState(null);

  const [manualDesc, setManualDesc] = useState("");
  const [manualResult, setManualResult] = useState("");
  const [manualSaving, setManualSaving] = useState(false);

  const [photoImage, setPhotoImage] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [photoWod, setPhotoWod] = useState(null);
  const [photoInterpreting, setPhotoInterpreting] = useState(false);
  const [photoError, setPhotoError] = useState(null);
  const [photoExtraSection, setPhotoExtraSection] = useState("metcon");
  const [photoExtraLine, setPhotoExtraLine] = useState("");

  const [logDate, setLogDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [logDesc, setLogDesc] = useState("");
  const [logResult, setLogResult] = useState("");
  const [logNotes, setLogNotes] = useState("");
  const [logAvgHr, setLogAvgHr] = useState("");
  const [logRecovery, setLogRecovery] = useState("");
  const [logHrv, setLogHrv] = useState("");
  const [logSleep, setLogSleep] = useState("");

  const [wodAvgHr, setWodAvgHr] = useState("");
  const [wodRecovery, setWodRecovery] = useState("");
  const [wodSleepHrs, setWodSleepHrs] = useState("");


  // null = tiliä ei ole vielä ladattu; { name, email, healthConsentAt } sen jälkeen
  const [account, setAccount] = useState(null);
  const [consentError, setConsentError] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const healthConsent = Boolean(account?.healthConsentAt);

  const loadAccount = useCallback(async () => {
    try {
      const res = await apiFetch("/api/account");
      if (!res.ok) return;
      const data = await res.json();
      setAccount(data.account || null);
    } catch (e) {
      // ei kriittistä - nimi ja terveysmittarikentät jäävät vain näyttämättä
    }
  }, []);

  // Palauttaa virhetekstin tai null, jos tallennus onnistui.
  async function updateHealthConsent(given) {
    setConsentError(null);
    try {
      const res = await apiFetch("/api/account/health-consent", { method: given ? "POST" : "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error);
      setAccount((prev) => ({ ...(prev || {}), healthConsentAt: data.healthConsentAt }));
      if (!given) {
        setLogAvgHr("");
        setLogRecovery("");
        setLogHrv("");
        setLogSleep("");
        setWodAvgHr("");
        setWodRecovery("");
        setWodSleepHrs("");
      }
      return null;
    } catch (e) {
      return "Suostumuksen tallennus epäonnistui. Yritä uudelleen.";
    }
  }

  async function acceptHealthConsent() {
    setConsentError(await updateHealthConsent(true));
  }

  const [reportRange, setReportRange] = useState(2);
  const [report, setReport] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState(null);
  const [usage, setUsage] = useState(null);
  // Estää tuplaklikkauksen: disabled-tila päivittyy vasta seuraavassa renderöinnissä.
  const aiInFlight = useRef({});
  const [selectedWorkout, setSelectedWorkout] = useState(null);
  const [timerWod, setTimerWod] = useState(null);

  const [prName, setPrName] = useState("");
  const [prDate, setPrDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [prValue, setPrValue] = useState("");
  const [prUnit, setPrUnit] = useState("kg");
  const [prError, setPrError] = useState(null);
  const [editingPrId, setEditingPrId] = useState(null);

  const loadAll = useCallback(async () => {
    try {
      const [wRes, pRes] = await Promise.all([apiFetch("/api/workouts"), apiFetch("/api/prs")]);
      const wData = await wRes.json();
      const pData = await pRes.json();
      setWorkouts(wData.workouts || []);
      setPrs(pData.prs || {});
    } catch (e) {
      // Verkko- tai palvelinvirhe (esim. huono yhteys) - ei jätetä "Ladataan…"-tilaan jumiin,
      // näytetään tyhjä näkymä jotta käyttäjä voi yrittää uudelleen (esim. päivittämällä sivun).
    } finally {
      setLoaded(true);
    }
  }, []);

  const loadUsage = useCallback(async () => {
    try {
      const res = await apiFetch("/api/usage");
      if (!res.ok) return;
      const data = await res.json();
      setUsage(data.usage || null);
    } catch (e) {
      // ei kriittistä - käyttölaskuri jää vain näyttämättä
    }
  }, []);

  useEffect(() => {
    loadAll();
    loadUsage();
    loadAccount();
    // Vanha selainkohtainen suostumus ei ole sidottu tiliin, joten sitä ei siirretä vaan se kysytään uudelleen.
    try {
      localStorage.removeItem("boksiloki_health_consent");
    } catch {
      // localStorage ei käytettävissä
    }
  }, [loadAll, loadUsage, loadAccount]);

  async function generateWod() {
    if (aiInFlight.current.wod) return;
    aiInFlight.current.wod = true;
    setGenerating(true);
    setGenError(null);
    setWod(null);
    try {
      const res = await apiFetch("/api/wod", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ focus, bodyPart, duration, level, equipment }),
      });
      if (res.status === 402) return (window.location.href = "/tilaus");
      const data = await res.json().catch(() => ({}));
      const limitError = userFacingError(res, data);
      if (limitError) return setGenError(limitError);
      if (!res.ok) throw new Error(data.error);
      setWod(data.wod);
    } catch (e) {
      setGenError("WOD:n luonti epäonnistui. Yritä uudelleen.");
    } finally {
      aiInFlight.current.wod = false;
      setGenerating(false);
      loadUsage();
    }
  }

  function describeWod(w) {
    const liikkeet = Array.isArray(w.metcon?.liikkeet) ? w.metcon.liikkeet.join(", ") : w.metcon?.liikkeet || "";
    const nimi = w.nimi || "Treeni";
    const muoto = w.metcon?.muoto ? ` — ${w.metcon.muoto}` : "";
    const osa = liikkeet ? `: ${liikkeet}` : "";
    return `${nimi}${muoto}${osa}`;
  }

  function describeWarmup(w) {
    const value = w.alkulammittely;
    if (!value) return "";
    const lines = Array.isArray(value) ? value : [value];
    return lines.length ? `Alkulämmittely:\n${lines.join("\n")}` : "";
  }

  async function saveWodToLog() {
    if (!wod) return;
    const notes = [describeWarmup(wod), wod.coach_cue ? `Vinkki: ${wod.coach_cue}` : ""].filter(Boolean).join("\n\n");
    await apiFetch("/api/workouts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date: logDate,
        desc: describeWod(wod),
        notes,
        focus,
        avgHr: healthConsent ? wodAvgHr : "",
        recovery: healthConsent ? wodRecovery : "",
        sleepHrs: healthConsent ? wodSleepHrs : "",
      }),
    });
    setWodAvgHr("");
    setWodRecovery("");
    setWodSleepHrs("");
    await loadAll();
    setTab("log");
  }

  async function saveManualWorkout() {
    if (!manualDesc.trim()) return;
    setManualSaving(true);
    await apiFetch("/api/workouts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date: logDate,
        desc: manualDesc.trim(),
        result: manualResult.trim(),
      }),
    });
    setManualDesc("");
    setManualResult("");
    setManualSaving(false);
    await loadAll();
    setTab("log");
  }

  async function handlePhotoSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoWod(null);
    setPhotoError(null);
    try {
      const { dataUrl, base64, mediaType } = await resizeImageFile(file);
      setPhotoPreview(dataUrl);
      setPhotoImage({ base64, mediaType });
    } catch (err) {
      setPhotoError("Kuvan lukeminen epäonnistui.");
    }
  }

  async function interpretPhoto() {
    if (!photoImage || aiInFlight.current.photo) return;
    aiInFlight.current.photo = true;
    setPhotoInterpreting(true);
    setPhotoError(null);
    setPhotoWod(null);
    try {
      const res = await apiFetch("/api/wod-photo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: photoImage.base64, mediaType: photoImage.mediaType }),
      });
      if (res.status === 402) return (window.location.href = "/tilaus");
      const data = await res.json().catch(() => ({}));
      const limitError = userFacingError(res, data);
      if (limitError) return setPhotoError(limitError);
      if (!res.ok) throw new Error(data.error);
      setPhotoWod(data.wod);
    } catch (e) {
      setPhotoError("Taulun tulkinta epäonnistui. Tarkista valaistus/terävyys ja yritä uudelleen.");
    } finally {
      aiInFlight.current.photo = false;
      setPhotoInterpreting(false);
      loadUsage();
    }
  }

  function addPhotoWodLine() {
    const line = photoExtraLine.trim();
    if (!line || !photoWod) return;
    setPhotoWod((prev) => {
      if (photoExtraSection === "metcon") {
        const liikkeet = Array.isArray(prev.metcon?.liikkeet) ? prev.metcon.liikkeet : [];
        return { ...prev, metcon: { ...(prev.metcon || {}), liikkeet: [...liikkeet, line] } };
      }
      const current = Array.isArray(prev[photoExtraSection]) ? prev[photoExtraSection] : [];
      return { ...prev, [photoExtraSection]: [...current, line] };
    });
    setPhotoExtraLine("");
  }

  async function savePhotoWodToLog() {
    if (!photoWod) return;
    const notes = ["Tulkittu salin taululta", describeWarmup(photoWod)].filter(Boolean).join("\n\n");
    await apiFetch("/api/workouts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date: logDate,
        desc: describeWod(photoWod),
        notes,
      }),
    });
    setPhotoWod(null);
    setPhotoPreview(null);
    setPhotoImage(null);
    await loadAll();
    setTab("log");
  }

  async function addLogEntry() {
    if (!logDesc.trim()) return;
    await apiFetch("/api/workouts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date: logDate,
        desc: logDesc.trim(),
        result: logResult.trim(),
        notes: logNotes.trim(),
        avgHr: healthConsent ? logAvgHr : "",
        recovery: healthConsent ? logRecovery : "",
        hrv: healthConsent ? logHrv : "",
        sleepHrs: healthConsent ? logSleep : "",
      }),
    });
    setLogDesc("");
    setLogResult("");
    setLogNotes("");
    setLogAvgHr("");
    setLogRecovery("");
    setLogHrv("");
    setLogSleep("");
    await loadAll();
  }

  async function deleteEntry(id) {
    await apiFetch(`/api/workouts?id=${id}`, { method: "DELETE" });
    await loadAll();
  }

  async function addPr() {
    setPrError(null);
    if (!prName.trim() || !prValue) {
      setPrError("Anna liikkeen nimi ja kilomäärä.");
      return;
    }
    await apiFetch("/api/prs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ label: prName.trim(), date: prDate, value: prValue, unit: prUnit }),
    });
    setPrName("");
    setPrValue("");
    await loadAll();
  }

  async function savePrEdit(id, label, date, value) {
    await apiFetch(`/api/prs/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ label, date, value }),
    });
    setEditingPrId(null);
    await loadAll();
  }

  async function deletePr(id) {
    await apiFetch(`/api/prs/${id}`, { method: "DELETE" });
    await loadAll();
  }

  async function generateReport() {
    if (aiInFlight.current.report) return;
    aiInFlight.current.report = true;
    setReportLoading(true);
    setReportError(null);
    setReport(null);
    try {
      const res = await apiFetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rangeMonths: reportRange }),
      });
      if (res.status === 402) return (window.location.href = "/tilaus");
      const data = await res.json().catch(() => ({}));
      const limitError = userFacingError(res, data);
      if (limitError) return setReportError(limitError);
      if (!res.ok) throw new Error(data.error);
      setReport(data.report);
    } catch (e) {
      setReportError("Raportin luonti epäonnistui. Yritä uudelleen.");
    } finally {
      aiInFlight.current.report = false;
      setReportLoading(false);
      loadUsage();
    }
  }

  const formStack = { marginBottom: 24 };
  const healthGrid = { display: "flex", flexWrap: "wrap", gap: "0 12px" };

  return (
    <div style={{ minHeight: "100vh", padding: "16px 16px calc(var(--tabbar-h) + 96px + env(safe-area-inset-bottom, 0px))" }}>
      <div style={{ maxWidth: 780, margin: "0 auto" }}>
        <header style={{ marginBottom: 6 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
              <Logo size={40} />
              <Wordmark size={30} />
            </div>
            <DatePill />
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "4px 12px", marginTop: 8 }}>
            <div style={{ ...mutedText, fontSize: 13, flex: "1 1 240px" }}>
              WOD-generaattori, lokikirja, ennätykset sekä raportointi treenaamisen tueksi.
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 4, fontSize: 13, color: "var(--muted)", minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere" }}>
              {account && <span style={{ marginRight: 4 }}>{account.name || account.email}</span>}
              <button onClick={() => setShowSettings(true)} style={textBtn}>
                Asetukset
              </button>
              <button onClick={() => signOut({ callbackUrl: "/login" })} style={textBtn}>
                Kirjaudu ulos
              </button>
            </div>
          </div>
        </header>

        <h1
          style={{
            fontFamily: displayFont,
            fontWeight: 800,
            fontSize: 40,
            lineHeight: 1,
            letterSpacing: "0.01em",
            textTransform: "uppercase",
            margin: "14px 0 18px",
          }}
        >
          {TAB_TITLES[tab]}
        </h1>

        {!loaded && <div style={{ color: "var(--muted)" }}>Ladataan…</div>}

        {loaded && tab === "plan" && (
          <div>
            <Segmented
              label="Tila"
              value={planMode}
              onChange={setPlanMode}
              options={[
                { key: "ai", label: "AI" },
                { key: "manual", label: "Käsin" },
                { key: "photo", label: "Kuva" },
              ]}
            />

            {planMode === "ai" && (
              <Panel style={formStack}>
                <Field label="Painopiste">
                  {["Voima", "Kestävyys / Metcon", "Taito", "Sekoitus"].map((f) => (
                    <Pill key={f} active={focus === f} onClick={() => setFocus(f)}>
                      {f}
                    </Pill>
                  ))}
                </Field>
                <Field label="Kehonosa">
                  {["Koko keho", "Jalat", "Yläkroppa", "Core", "Selkä"].map((b) => (
                    <Pill key={b} active={bodyPart === b} onClick={() => setBodyPart(b)}>
                      {b}
                    </Pill>
                  ))}
                </Field>
                <Field label="Kesto">
                  {[20, 30, 45, 60].map((d) => (
                    <Pill key={d} active={duration === d} onClick={() => setDuration(d)}>
                      {d} min
                    </Pill>
                  ))}
                </Field>
                <Field label="Taso">
                  {["Scaled", "RX"].map((l) => (
                    <Pill key={l} active={level === l} onClick={() => setLevel(l)}>
                      {l}
                    </Pill>
                  ))}
                </Field>
                <Field label="Välineet">
                  {["Ei välineitä", "Kahvakuula", "Täysi varustus"].map((e) => (
                    <Pill key={e} active={equipment === e} onClick={() => setEquipment(e)}>
                      {e}
                    </Pill>
                  ))}
                </Field>
                <button className="bl-press" onClick={generateWod} disabled={generating} style={{ ...primaryBtn, opacity: generating ? 0.6 : 1 }}>
                  {generating ? "LUODAAN…" : "LUO TÄMÄN PÄIVÄN WOD"}
                </button>
                <UsageNote usage={usage?.wod} />
                {genError && <div style={errorText}>{genError}</div>}
              </Panel>
            )}

            {planMode === "ai" && wod && (
              <WodCard wod={wod} onSave={saveWodToLog} onOpenTimer={() => setTimerWod(wod)}>
                <div style={{ ...dashedDivider, marginTop: 18, paddingTop: 14 }}>
                  <div style={{ ...labelStyle, marginBottom: 10 }}>Palautumisdata (kellosta/sykevyöstä, valinnainen)</div>
                  {account && !healthConsent && <HealthConsentCheckbox onAccept={acceptHealthConsent} error={consentError} />}
                  {healthConsent && (
                    <div style={healthGrid}>
                      <div style={{ flex: "1 1 130px" }}>
                        <Field label="Keskisyke"><input type="text" value={wodAvgHr} onChange={(e) => setWodAvgHr(e.target.value)} style={inputStyle} /></Field>
                      </div>
                      <div style={{ flex: "1 1 130px" }}>
                        <Field label="Palautuminen"><input type="text" value={wodRecovery} onChange={(e) => setWodRecovery(e.target.value)} style={inputStyle} /></Field>
                      </div>
                      <div style={{ flex: "1 1 100px" }}>
                        <Field label="Uni (h)"><input type="text" value={wodSleepHrs} onChange={(e) => setWodSleepHrs(e.target.value)} style={inputStyle} /></Field>
                      </div>
                    </div>
                  )}
                </div>
              </WodCard>
            )}

            {planMode === "manual" && (
              <Panel style={formStack}>
                <h2 style={sectionTitle}>Luo oma treeni</h2>
                <Field label="Treeni">
                  <textarea
                    value={manualDesc}
                    onChange={(e) => setManualDesc(e.target.value)}
                    rows={6}
                    placeholder={"Kirjoita treeni vapaasti, esim.\n21-15-9\nThruster (42,5/30 kg)\nPull-up"}
                    style={{ ...inputStyle, lineHeight: 1.45, resize: "vertical" }}
                  />
                </Field>
                <Field label="Tulos (valinnainen)">
                  <input type="text" value={manualResult} onChange={(e) => setManualResult(e.target.value)} style={inputStyle} />
                </Field>
                <button
                  className="bl-press"
                  onClick={saveManualWorkout}
                  disabled={!manualDesc.trim() || manualSaving}
                  style={{ ...primaryBtn, opacity: !manualDesc.trim() || manualSaving ? 0.6 : 1 }}
                >
                  {manualSaving ? "TALLENNETAAN…" : "TALLENNA LOKIIN"}
                </button>
              </Panel>
            )}

            {planMode === "photo" && (
              <Panel style={formStack}>
                <h2 style={sectionTitle}>Ohjattu WOD — kuvaa taulu</h2>
                <Field label="Kuva salin liitutaulusta">
                  <input type="file" accept="image/*" onChange={handlePhotoSelect} style={{ color: "var(--muted)" }} />
                </Field>
                {photoPreview && (
                  <div style={{ marginBottom: 16 }}>
                    <img
                      src={photoPreview}
                      alt="Esikatselu"
                      style={{ maxWidth: "100%", height: "auto", borderRadius: 8, border: "2px solid var(--ink)", display: "block" }}
                    />
                  </div>
                )}
                <button
                  className="bl-press"
                  onClick={interpretPhoto}
                  disabled={!photoImage || photoInterpreting}
                  style={{ ...primaryBtn, opacity: !photoImage || photoInterpreting ? 0.6 : 1 }}
                >
                  {photoInterpreting ? "TULKITAAN…" : "TULKITSE TAULU"}
                </button>
                <UsageNote usage={usage?.photo} />
                {photoError && <div style={errorText}>{photoError}</div>}
              </Panel>
            )}

            {planMode === "photo" && photoWod && (
              <WodCard
                wod={photoWod}
                onSave={savePhotoWodToLog}
                onOpenTimer={() => setTimerWod(photoWod)}
                warning={photoWod.epavarma ? "Kuva oli osittain epäselvä — tarkista lukemat ennen tallennusta." : null}
              >
                <div style={{ ...dashedDivider, marginTop: 18, paddingTop: 14 }}>
                  <div style={{ ...labelStyle, marginBottom: 10 }}>Puuttuuko taulusta jokin? Lisää rivi käsin</div>
                  <div style={{ marginBottom: 4 }}>
                    {[
                      { key: "alkulammittely", label: "Alkulämmittely" },
                      { key: "voimaosuus", label: "Voimaosuus" },
                      { key: "metcon", label: "Metcon" },
                    ].map((s) => (
                      <Pill key={s.key} active={photoExtraSection === s.key} onClick={() => setPhotoExtraSection(s.key)}>
                        {s.label}
                      </Pill>
                    ))}
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
                    <input
                      type="text"
                      value={photoExtraLine}
                      onChange={(e) => setPhotoExtraLine(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && addPhotoWodLine()}
                      placeholder="esim. 10 devil's press (2x22,5 kg)"
                      style={{ ...inputStyle, flex: "1 1 160px", minWidth: 0 }}
                    />
                    <button
                      onClick={addPhotoWodLine}
                      disabled={!photoExtraLine.trim()}
                      style={{
                        ...secondaryBtn,
                        minHeight: 44,
                        flexShrink: 0,
                        opacity: !photoExtraLine.trim() ? 0.6 : 1,
                      }}
                    >
                      LISÄÄ
                    </button>
                  </div>
                </div>
              </WodCard>
            )}

            <GlossaryPanel
              title="CROSSFIT-SANASTO"
              teaser="Uusi CrossFitissä? Tarkista mitä For Time, AMRAP, EMOM ja muut lyhenteet tarkoittavat."
              items={wodFormats}
            />
            <GlossaryPanel
              title="LIIKKEIDEN LYHENTEET"
              teaser="Mitä DU, KBS, T2B ja muut taululla näkyvät lyhenteet tarkoittavat?"
              items={movementAbbreviations}
            />
          </div>
        )}

        {loaded && tab === "log" && (
          <div>
            <Panel style={formStack}>
              <h2 style={sectionTitle}>Lisää merkintä</h2>
              <Field label="Päivämäärä">
                <input type="date" value={logDate} onChange={(e) => setLogDate(e.target.value)} style={dateInputStyle} />
              </Field>
              <Field label="Treeni">
                <input type="text" value={logDesc} onChange={(e) => setLogDesc(e.target.value)} style={inputStyle} />
              </Field>
              <Field label="Tulos">
                <input type="text" value={logResult} onChange={(e) => setLogResult(e.target.value)} style={inputStyle} />
              </Field>
              <Field label="Muistiinpanot">
                <input type="text" value={logNotes} onChange={(e) => setLogNotes(e.target.value)} style={inputStyle} />
              </Field>
              {account && !healthConsent && <HealthConsentCheckbox onAccept={acceptHealthConsent} error={consentError} />}
              {healthConsent && (
                <div style={healthGrid}>
                  <div style={{ flex: "1 1 130px" }}>
                    <Field label="Keskisyke"><input type="text" value={logAvgHr} onChange={(e) => setLogAvgHr(e.target.value)} style={inputStyle} /></Field>
                  </div>
                  <div style={{ flex: "1 1 130px" }}>
                    <Field label="Palautuminen"><input type="text" value={logRecovery} onChange={(e) => setLogRecovery(e.target.value)} style={inputStyle} /></Field>
                  </div>
                  <div style={{ flex: "1 1 100px" }}>
                    <Field label="HRV (ms)"><input type="text" value={logHrv} onChange={(e) => setLogHrv(e.target.value)} style={inputStyle} /></Field>
                  </div>
                  <div style={{ flex: "1 1 100px" }}>
                    <Field label="Uni (h)"><input type="text" value={logSleep} onChange={(e) => setLogSleep(e.target.value)} style={inputStyle} /></Field>
                  </div>
                </div>
              )}
              <button className="bl-press" onClick={addLogEntry} style={{ ...primaryBtn, marginTop: 6 }}>LISÄÄ</button>
            </Panel>

            {workouts.length > 0 && (
              <Panel style={{ padding: "2px 18px" }}>
                {workouts.map((w, i) => (
                  <div
                    key={w.id}
                    onClick={() => setSelectedWorkout(w)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      padding: "12px 0",
                      borderTop: i === 0 ? "none" : "2px solid var(--ink)",
                      cursor: "pointer",
                    }}
                  >
                    <DateTile date={new Date(w.date).toISOString().slice(0, 10)} />
                    <div style={{ flex: "1 1 auto", minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: 15,
                          fontWeight: 500,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {w.desc}
                      </div>
                      {w.result && (
                        <div style={{ display: "flex", alignItems: "baseline", gap: 6, minWidth: 0 }}>
                          <span style={{ ...labelStyle, fontSize: 13, flexShrink: 0 }}>Tulos</span>
                          <span
                            style={{
                              fontFamily: displayFont,
                              fontWeight: 800,
                              fontSize: 26,
                              lineHeight: 1.1,
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                              minWidth: 0,
                            }}
                          >
                            {w.result}
                          </span>
                        </div>
                      )}
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteEntry(w.id);
                      }}
                      style={{ ...textBtn, color: "var(--danger)", flexShrink: 0 }}
                    >
                      Poista
                    </button>
                  </div>
                ))}
              </Panel>
            )}
          </div>
        )}

        {loaded && tab === "prs" && (
          <div>
            <Panel style={formStack}>
              <h2 style={sectionTitle}>Lisää ennätys</h2>
              <Field label="Liikkeen nimi">
                <input
                  type="text"
                  list="pr-movement-list"
                  placeholder="esim. Takakyykky, Fran, Etunosto..."
                  value={prName}
                  onChange={(e) => setPrName(e.target.value)}
                  style={inputStyle}
                />
                <datalist id="pr-movement-list">
                  {Object.keys(prs).map((label) => (
                    <option key={label} value={label} />
                  ))}
                </datalist>
              </Field>
              <Field label="Yksikkö">
                {[
                  { key: "kg", label: "Kilot" },
                  { key: "toistoa", label: "Toistot" },
                  { key: "aika", label: "Aika" },
                ].map((u) => (
                  <Pill key={u.key} active={prUnit === u.key} onClick={() => setPrUnit(u.key)}>
                    {u.label}
                  </Pill>
                ))}
              </Field>
              <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)", gap: 12 }}>
                <Field label="Päivämäärä">
                  <input type="date" value={prDate} onChange={(e) => setPrDate(e.target.value)} style={dateInputStyle} />
                </Field>
                <Field label={prUnit === "kg" ? "Kilomäärä (kg)" : prUnit === "toistoa" ? "Toistot" : "Aika (esim. 3:45)"}>
                  <input
                    type="text"
                    placeholder={prUnit === "kg" ? "esim. 100" : prUnit === "toistoa" ? "esim. 3" : "esim. 3:45"}
                    value={prValue}
                    onChange={(e) => setPrValue(e.target.value)}
                    style={inputStyle}
                  />
                </Field>
              </div>
              <button className="bl-press" onClick={addPr} style={primaryBtn}>TALLENNA</button>
              {prError && <div style={errorText}>{prError}</div>}
            </Panel>

            {Object.keys(prs).length === 0 ? (
              <div style={{ ...mutedText, fontSize: 15 }}>
                Ei vielä ennätyksiä. Lisää ensimmäinen liike yllä olevalla lomakkeella.
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 280px), 1fr))", gap: 20 }}>
                {Object.entries(prs).map(([label, data]) => {
                  const sorted = [...data.history].sort((a, b) => (a.date < b.date ? 1 : -1));
                  const latest = sorted[0];
                  return (
                    <Panel key={label}>
                      <div style={{ ...labelStyle, color: "var(--ink)", fontSize: 17, overflowWrap: "anywhere" }}>{label}</div>
                      <div style={{ fontFamily: displayFont, fontWeight: 800, fontSize: 32, lineHeight: 1.05, marginTop: 2 }}>
                        {latest ? `${latest.value} ${data.unit}` : "—"}
                      </div>
                      {data.history.length > 1 && (
                        <div style={{ height: 50, marginTop: 6 }}>
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={data.history.map((h, i) => ({ ...h, i, v: Number(String(h.value).replace(",", ".")) }))}>
                              <Line type="monotone" dataKey="v" stroke="var(--accent)" dot={false} strokeWidth={2.5} />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                      <div style={{ marginTop: 10 }}>
                        {sorted.map((h) => (
                          <PrEntryRow
                            key={h.id}
                            entry={h}
                            unit={data.unit}
                            editing={editingPrId === h.id}
                            onEdit={() => setEditingPrId(h.id)}
                            onCancel={() => setEditingPrId(null)}
                            onSave={(date, value) => savePrEdit(h.id, label, date, value)}
                            onDelete={() => deletePr(h.id)}
                          />
                        ))}
                      </div>
                    </Panel>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {loaded && tab === "report" && (
          <div>
            <Panel style={formStack}>
              <h2 style={sectionTitle}>Kehitysraportti</h2>
              <Field label="Tarkastelujakso">
                {[1, 2, 3].map((m) => (
                  <Pill key={m} active={reportRange === m} onClick={() => setReportRange(m)}>
                    {m} kk
                  </Pill>
                ))}
              </Field>
              <button className="bl-press" onClick={generateReport} disabled={reportLoading} style={{ ...primaryBtn, opacity: reportLoading ? 0.6 : 1 }}>
                {reportLoading ? "ANALYSOIDAAN…" : "LUO RAPORTTI"}
              </button>
              <UsageNote usage={usage?.report} />
              {reportError && <div style={errorText}>{reportError}</div>}
            </Panel>
            {report && (
              <Panel>
                <div style={{ display: "flex", alignItems: "baseline", flexWrap: "wrap", gap: "0 10px", marginBottom: 14 }}>
                  <span style={{ fontFamily: displayFont, fontWeight: 800, fontSize: 44, lineHeight: 1, color: "var(--accent)" }}>{report.currentCount}</span>
                  <span style={{ ...mutedText }}>treeniä tarkastelujaksolla (edellisellä {report.previousCount})</span>
                </div>
                {["yhteenveto", "vahvuudet", "huomiot", "suositus"].map((k) => (
                  <div key={k} style={{ ...dashedDivider, paddingTop: 12, marginBottom: 14 }}>
                    <div style={{ ...labelStyle, color: "var(--ink)", fontSize: 16, marginBottom: 4 }}>{k}</div>
                    <div style={{ fontSize: 15, lineHeight: 1.55 }}>{report[k]}</div>
                  </div>
                ))}
              </Panel>
            )}
          </div>
        )}

        <div style={{ textAlign: "center", marginTop: 30 }}>
          <a href="/tietosuoja" style={{ display: "inline-block", lineHeight: "44px", fontSize: 14 }}>Tietosuoja</a>
        </div>
      </div>

      {selectedWorkout && (
        <Modal title={formatIsoDate(new Date(selectedWorkout.date).toISOString())} onClose={() => setSelectedWorkout(null)} zIndex={50} maxWidth={560}>
          <div style={{ fontSize: 17, fontWeight: 500, lineHeight: 1.45, marginBottom: 14, whiteSpace: "pre-wrap" }}>{selectedWorkout.desc}</div>

          {selectedWorkout.result && (
            <div style={{ ...dashedDivider, paddingTop: 12, marginBottom: 12 }}>
              <div style={labelStyle}>Tulos</div>
              <div style={{ fontFamily: displayFont, fontWeight: 800, fontSize: 30, lineHeight: 1.1, overflowWrap: "anywhere" }}>{selectedWorkout.result}</div>
            </div>
          )}

          {selectedWorkout.notes && (
            <div style={{ ...dashedDivider, paddingTop: 12, marginBottom: 12 }}>
              <div style={labelStyle}>Muistiinpanot</div>
              <div style={{ fontSize: 15, lineHeight: 1.5, fontStyle: "italic", whiteSpace: "pre-wrap" }}>{selectedWorkout.notes}</div>
            </div>
          )}

          {(selectedWorkout.avgHr || selectedWorkout.recovery || selectedWorkout.hrv || selectedWorkout.sleepHrs) && (
            <div style={{ ...dashedDivider, paddingTop: 12 }}>
              <div style={{ ...labelStyle, marginBottom: 6 }}>Mittarit</div>
              <div style={{ fontFamily: displayFont, fontWeight: 700, fontSize: 18, letterSpacing: "0.03em", display: "flex", gap: "4px 16px", flexWrap: "wrap" }}>
                {selectedWorkout.avgHr && <span>Keskisyke {selectedWorkout.avgHr}</span>}
                {selectedWorkout.recovery && <span>Palautuminen {selectedWorkout.recovery}</span>}
                {selectedWorkout.hrv && <span>HRV {selectedWorkout.hrv}ms</span>}
                {selectedWorkout.sleepHrs && <span>Uni {selectedWorkout.sleepHrs}h</span>}
              </div>
            </div>
          )}

          <button
            onClick={() => {
              deleteEntry(selectedWorkout.id);
              setSelectedWorkout(null);
            }}
            style={{ ...secondaryBtn, color: "var(--danger)", marginTop: 20 }}
          >
            Poista merkintä
          </button>
        </Modal>
      )}

      {timerWod && <TimerModal wod={timerWod} onClose={() => setTimerWod(null)} />}

      {showSettings && (
        <AccountSettings account={account} onRevokeHealthConsent={() => updateHealthConsent(false)} onClose={() => setShowSettings(false)} />
      )}

      <FeedbackButton page={tab} />

      <TabBar tab={tab} onChange={setTab} />
    </div>
  );
}

function PrEntryRow({ entry, unit, editing, onEdit, onCancel, onSave, onDelete }) {
  const [date, setDate] = useState(entry.date);
  const [value, setValue] = useState(entry.value);

  const rowStyle = { borderTop: "2px solid var(--ink)", padding: "10px 0" };

  if (editing) {
    return (
      <div style={{ ...rowStyle, display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          aria-label="Päivämäärä"
          style={{ ...dateInputStyle, flex: "1 1 150px", minWidth: 0 }}
        />
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-label="Arvo"
          style={{ ...inputStyle, width: 90, flex: "0 0 auto" }}
        />
        <button onClick={() => onSave(date, value)} style={{ ...primaryBtn, minHeight: 44, fontSize: 18, padding: "0 16px", boxShadow: "none" }}>
          OK
        </button>
        <button onClick={onCancel} style={{ ...secondaryBtn, minHeight: 44, fontSize: 16 }}>
          Peru
        </button>
      </div>
    );
  }

  return (
    <div style={{ ...rowStyle, display: "flex", alignItems: "center", gap: 10 }}>
      <DateTile date={entry.date} />
      <div style={{ flex: "1 1 auto", minWidth: 0 }}>
        <div style={{ fontFamily: displayFont, fontWeight: 800, fontSize: 24, lineHeight: 1, overflowWrap: "anywhere" }}>
          {entry.value} <span style={{ fontSize: 16, fontWeight: 700 }}>{unit}</span>
        </div>
        <div aria-hidden="true" style={{ fontSize: 13, color: "var(--muted)", marginTop: 2 }}>
          {String(entry.date).slice(0, 4)}
        </div>
      </div>
      <span style={{ display: "flex", flexShrink: 0 }}>
        <button onClick={onEdit} style={textBtn}>
          Muokkaa
        </button>
        <button onClick={onDelete} style={{ ...textBtn, color: "var(--danger)" }}>
          Poista
        </button>
      </span>
    </div>
  );
}
