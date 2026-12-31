"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { signOut } from "next-auth/react";
import { LineChart, Line, ResponsiveContainer } from "recharts";
import { apiFetch } from "@/lib/apiFetch";
import { Panel, Field, inputStyle, primaryBtn } from "@/components/ui";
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
    <Panel style={{ padding: 20, marginTop: 20 }}>
      <div
        onClick={() => setOpen((v) => !v)}
        style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }}
      >
        <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 22 }}>{title}</div>
        <div style={{ color: "var(--chalk-dim)", fontSize: 20, lineHeight: 1 }}>{open ? "−" : "+"}</div>
      </div>
      {!open && <div style={{ color: "var(--chalk-dim)", fontSize: 13, marginTop: 6 }}>{teaser}</div>}
      {open && (
        <div style={{ marginTop: 14 }}>
          {items.map((f) => (
            <div key={f.term} style={{ marginBottom: 14 }}>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 13, color: "var(--rust)", marginBottom: 2 }}>
                {f.term}
              </div>
              <div style={{ fontSize: 13, color: "var(--chalk-dim)", lineHeight: 1.5 }}>{f.desc}</div>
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
    <div style={{ fontSize: 12, color: "var(--chalk-dim)", marginTop: 8 }}>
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
    <label style={{ display: "flex", gap: 8, alignItems: "flex-start", fontSize: 12, color: "var(--chalk-dim)", marginBottom: 10, cursor: "pointer" }}>
      <input
        type="checkbox"
        checked={false}
        onChange={onAccept}
        style={{ marginTop: 2, flexShrink: 0 }}
      />
      <span>
        Annan suostumukseni siihen, että syöttämäni terveysmittarit (esim. syke, HRV, uni) tallennetaan palveluun ja
        lähetetään tekoälyn käsiteltäväksi treeniehdotusten ja raporttien tuottamista varten. Tekoälyn käsittely
        tapahtuu Yhdysvalloissa. Voin peruuttaa suostumuksen milloin tahansa.{" "}
        <a href="/tietosuoja" target="_blank" rel="noopener noreferrer" style={{ color: "var(--steel)" }}>
          Lue tietosuojaseloste.
        </a>
        {error && <span style={{ display: "block", color: "var(--red)", marginTop: 6 }}>{error}</span>}
      </span>
    </label>
  );
}

function WodLines({ value, fontSize = 14 }) {
  if (!value) return null;
  const lines = Array.isArray(value) ? value : [value];
  return (
    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize }}>
      {lines.map((line, i) => {
        const isHeading = typeof line === "string" && line.trim().endsWith(":");
        if (isHeading) {
          return (
            <div key={i} style={{ marginTop: i === 0 ? 0 : 8, marginBottom: 2 }}>
              {line}
            </div>
          );
        }
        return (
          <div key={i} style={{ display: "flex", gap: 8, marginBottom: 4, paddingLeft: 4 }}>
            <span style={{ color: "var(--chalk-dim)" }}>•</span>
            <span>{line}</span>
          </div>
        );
      })}
    </div>
  );
}

function WodCard({ wod, warning, onSave, saveLabel = "Tallenna lokiin", onOpenTimer, children }) {
  return (
    <Panel style={{ padding: 24, background: "var(--bg3)" }}>
      <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 30, borderBottom: "2px solid var(--rust)", display: "inline-block", marginBottom: 16 }}>
        {wod.nimi || "Treeni"}
      </div>
      {wod.alkulammittely && (
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 11, color: "var(--chalk-dim)", textTransform: "uppercase" }}>Alkulämmittely</div>
          <WodLines value={wod.alkulammittely} />
        </div>
      )}
      {wod.voimaosuus && (
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 11, color: "var(--chalk-dim)", textTransform: "uppercase" }}>Voimaosuus</div>
          <WodLines value={wod.voimaosuus} />
        </div>
      )}
      {wod.metcon?.liikkeet && (
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 11, color: "var(--rust)", textTransform: "uppercase" }}>
            Metcon {wod.metcon?.muoto ? `— ${wod.metcon.muoto}` : ""} {wod.metcon?.aikaraja ? `(${wod.metcon.aikaraja})` : ""}
          </div>
          <WodLines value={wod.metcon.liikkeet} fontSize={15} />
        </div>
      )}
      {wod.metcon?.liikkeet && onOpenTimer && (
        <button
          onClick={onOpenTimer}
          style={{ ...primaryBtn, marginBottom: 14, background: "transparent", border: "1px solid var(--steel)", color: "var(--steel)" }}
        >
          Käynnistä ajastin
        </button>
      )}
      {wod.coach_cue && <div style={{ fontSize: 13, color: "var(--steel)", fontStyle: "italic" }}>Vinkki: {wod.coach_cue}</div>}
      {warning && (
        <div style={{ color: "var(--red)", fontSize: 13, marginTop: 14, padding: "10px 12px", border: "1px solid var(--red)", borderRadius: 3 }}>
          {warning}
        </div>
      )}
      {children}
      <button onClick={onSave} style={{ ...primaryBtn, marginTop: 18, background: "transparent", border: "1px solid var(--chalk)", color: "var(--chalk)" }}>
        {saveLabel}
      </button>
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
    <div
      onClick={onClose}
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, zIndex: 60 }}
    >
      <div onClick={(e) => e.stopPropagation()} style={{ maxWidth: 380, width: "100%" }}>
        <Panel style={{ padding: 28, background: "var(--bg3)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
            <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 22 }}>AJASTIN</div>
            <button onClick={onClose} style={{ background: "transparent", border: "none", color: "var(--chalk-dim)", fontSize: 18, cursor: "pointer", lineHeight: 1 }}>
              ✕
            </button>
          </div>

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
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 64,
              textAlign: "center",
              color: isLow ? "var(--red)" : "var(--chalk)",
              margin: "16px 0 2px",
            }}
          >
            {formatTime(remaining)}
          </div>
          <div style={{ textAlign: "center", color: finished ? "var(--red)" : "var(--chalk-dim)", fontSize: 12, marginBottom: 18 }}>
            {finished ? "AIKA LOPPUI" : "jäljellä"}
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center", marginBottom: 22 }}>
            {!running ? (
              <button onClick={handleStart} style={primaryBtn}>KÄYNNISTÄ</button>
            ) : (
              <button
                onClick={() => setRunning(false)}
                style={{ ...primaryBtn, background: "transparent", border: "1px solid var(--chalk)", color: "var(--chalk)" }}
              >
                PYSÄYTÄ
              </button>
            )}
            <button
              onClick={handleReset}
              style={{ ...primaryBtn, background: "transparent", border: "1px solid var(--line)", color: "var(--chalk-dim)" }}
            >
              NOLLAA
            </button>
          </div>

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

          <div style={{ color: "var(--chalk-dim)", fontSize: 11, marginTop: 8, textAlign: "center" }}>
            Pidä näyttö pystyssä ajastimen aikana — puhelimen näytön sammuminen keskeyttää ajastimen taustalla useimmilla selaimilla.
          </div>
        </Panel>
      </div>
    </div>
  );
}

function Pill({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      style={{
        fontSize: 13,
        fontWeight: 500,
        padding: "7px 14px",
        marginRight: 8,
        marginBottom: 8,
        borderRadius: 999,
        border: `1px solid ${active ? "var(--rust)" : "var(--line)"}`,
        background: active ? "rgba(193,101,46,0.18)" : "transparent",
        color: active ? "var(--rust)" : "var(--chalk-dim)",
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  );
}

const topBarBtn = {
  background: "transparent",
  border: "none",
  color: "var(--steel)",
  cursor: "pointer",
  fontSize: 12,
  padding: "4px 0",
  marginRight: 14,
};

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

  return (
    <div style={{ minHeight: "100vh", padding: "24px 16px 96px" }}>
      <div style={{ maxWidth: 780, margin: "0 auto" }}>
        <div style={{ marginBottom: 22, display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
          <div>
            <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 42 }}>
              BOKSI<span style={{ color: "var(--rust)" }}>LOKI</span>
            </div>
            <div style={{ color: "var(--chalk-dim)", fontSize: 13 }}>WOD-generaattori, lokikirja, ennätykset sekä raportointi treenaamisen tueksi.</div>
          </div>
          <div style={{ fontSize: 12, color: "var(--chalk-dim)", minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere" }}>
            {account && <div style={{ marginBottom: 4 }}>{account.name || account.email}</div>}
            <button onClick={() => setShowSettings(true)} style={topBarBtn}>
              Asetukset
            </button>
            <button onClick={() => signOut({ callbackUrl: "/login" })} style={topBarBtn}>
              Kirjaudu ulos
            </button>
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
          {["plan", "log", "prs", "report"].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: 20,
                letterSpacing: "0.08em",
                padding: "10px 22px",
                background: tab === t ? "var(--rust)" : "transparent",
                color: tab === t ? "var(--bg)" : "var(--chalk-dim)",
                border: `1px solid ${tab === t ? "var(--rust)" : "var(--line)"}`,
                borderRadius: 3,
                cursor: "pointer",
              }}
            >
              {{ plan: "LUO WOD", log: "LOKI", prs: "ENNÄTYKSET", report: "RAPORTTI" }[t]}
            </button>
          ))}
        </div>

        {!loaded && <div style={{ color: "var(--chalk-dim)" }}>Ladataan…</div>}

        {loaded && tab === "plan" && (
          <div>
            <Field label="Tila">
              {[
                { key: "ai", label: "Luo WOD" },
                { key: "manual", label: "Luo oma" },
                { key: "photo", label: "Ohjattu WOD" },
              ].map((m) => (
                <Pill key={m.key} active={planMode === m.key} onClick={() => setPlanMode(m.key)}>
                  {m.label}
                </Pill>
              ))}
            </Field>

            {planMode === "ai" && (
              <Panel style={{ padding: 20, marginBottom: 20 }}>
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
                <button onClick={generateWod} disabled={generating} style={primaryBtn}>
                  {generating ? "LUODAAN…" : "LUO TÄMÄN PÄIVÄN WOD"}
                </button>
                <UsageNote usage={usage?.wod} />
                {genError && <div style={{ color: "var(--red)", fontSize: 13, marginTop: 10 }}>{genError}</div>}
              </Panel>
            )}

            {planMode === "ai" && wod && (
              <WodCard wod={wod} onSave={saveWodToLog} onOpenTimer={() => setTimerWod(wod)}>
                <div style={{ fontSize: 11, color: "var(--chalk-dim)", textTransform: "uppercase", marginTop: 18, marginBottom: 8 }}>
                  Palautumisdata (kellosta/sykevyöstä, valinnainen)
                </div>
                {account && !healthConsent && <HealthConsentCheckbox onAccept={acceptHealthConsent} error={consentError} />}
                {healthConsent && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 10 }}>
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
              </WodCard>
            )}

            {planMode === "manual" && (
              <Panel style={{ padding: 20, marginBottom: 20 }}>
                <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, marginBottom: 12 }}>LUO OMA TREENI</div>
                <Field label="Treeni">
                  <textarea
                    value={manualDesc}
                    onChange={(e) => setManualDesc(e.target.value)}
                    rows={6}
                    placeholder={"Kirjoita treeni vapaasti, esim.\n21-15-9\nThruster (42,5/30 kg)\nPull-up"}
                    style={{ ...inputStyle, fontFamily: "'JetBrains Mono', monospace", resize: "vertical" }}
                  />
                </Field>
                <Field label="Tulos (valinnainen)">
                  <input type="text" value={manualResult} onChange={(e) => setManualResult(e.target.value)} style={inputStyle} />
                </Field>
                <button onClick={saveManualWorkout} disabled={!manualDesc.trim() || manualSaving} style={primaryBtn}>
                  {manualSaving ? "TALLENNETAAN…" : "TALLENNA LOKIIN"}
                </button>
              </Panel>
            )}

            {planMode === "photo" && (
              <Panel style={{ padding: 20, marginBottom: 20 }}>
                <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, marginBottom: 12 }}>OHJATTU WOD — KUVAA TAULU</div>
                <Field label="Kuva salin liitutaulusta">
                  <input type="file" accept="image/*" onChange={handlePhotoSelect} style={{ color: "var(--chalk-dim)", fontSize: 13 }} />
                </Field>
                {photoPreview && (
                  <div style={{ marginBottom: 14 }}>
                    <img
                      src={photoPreview}
                      alt="Esikatselu"
                      style={{ maxWidth: "100%", height: "auto", borderRadius: 4, border: "1px solid var(--line)", display: "block" }}
                    />
                  </div>
                )}
                <button onClick={interpretPhoto} disabled={!photoImage || photoInterpreting} style={primaryBtn}>
                  {photoInterpreting ? "TULKITAAN…" : "TULKITSE TAULU"}
                </button>
                <UsageNote usage={usage?.photo} />
                {photoError && <div style={{ color: "var(--red)", fontSize: 13, marginTop: 10 }}>{photoError}</div>}
              </Panel>
            )}

            {planMode === "photo" && photoWod && (
              <WodCard
                wod={photoWod}
                onSave={savePhotoWodToLog}
                onOpenTimer={() => setTimerWod(photoWod)}
                warning={photoWod.epavarma ? "Kuva oli osittain epäselvä — tarkista lukemat ennen tallennusta." : null}
              >
                <div style={{ fontSize: 11, color: "var(--chalk-dim)", textTransform: "uppercase", marginTop: 18, marginBottom: 8 }}>
                  Puuttuuko taulusta jokin? Lisää rivi käsin
                </div>
                <div style={{ marginBottom: 8 }}>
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
                      fontFamily: "'Bebas Neue', sans-serif",
                      fontSize: 14,
                      padding: "0 18px",
                      background: "var(--rust)",
                      color: "var(--bg)",
                      border: "none",
                      borderRadius: 3,
                      cursor: "pointer",
                      flexShrink: 0,
                    }}
                  >
                    LISÄÄ
                  </button>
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
            <Panel style={{ padding: 20, marginBottom: 20 }}>
              <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, marginBottom: 12 }}>LISÄÄ MERKINTÄ</div>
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
                <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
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
              <button onClick={addLogEntry} style={{ ...primaryBtn, marginTop: 10 }}>LISÄÄ</button>
            </Panel>

            {workouts.map((w) => (
              <Panel
                key={w.id}
                style={{ padding: 16, marginBottom: 10, cursor: "pointer" }}
                onClick={() => setSelectedWorkout(w)}
              >
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: "var(--chalk-dim)" }}>
                      {new Date(w.date).toISOString().slice(0, 10)}
                    </div>
                    <div
                      style={{
                        fontSize: 14,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {w.desc}
                    </div>
                    {w.result && <div style={{ color: "var(--rust)" }}>Tulos: {w.result}</div>}
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteEntry(w.id);
                    }}
                    style={{ background: "transparent", border: "none", color: "var(--chalk-dim)", cursor: "pointer", flexShrink: 0 }}
                  >
                    Poista
                  </button>
                </div>
              </Panel>
            ))}
          </div>
        )}

        {loaded && tab === "prs" && (
          <div>
            <Panel style={{ padding: 20, marginBottom: 20 }}>
              <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, marginBottom: 12 }}>LISÄÄ ENNÄTYS</div>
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
              <button onClick={addPr} style={primaryBtn}>TALLENNA</button>
              {prError && <div style={{ color: "var(--red)", fontSize: 13, marginTop: 10 }}>{prError}</div>}
            </Panel>

            {Object.keys(prs).length === 0 ? (
              <div style={{ color: "var(--chalk-dim)", fontSize: 14 }}>
                Ei vielä ennätyksiä. Lisää ensimmäinen liike yllä olevalla lomakkeella.
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 14 }}>
                {Object.entries(prs).map(([label, data]) => {
                  const sorted = [...data.history].sort((a, b) => (a.date < b.date ? 1 : -1));
                  const latest = sorted[0];
                  return (
                    <Panel key={label} style={{ padding: 16 }}>
                      <div style={{ fontSize: 13, color: "var(--chalk-dim)" }}>{label}</div>
                      <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 26, color: "var(--red)" }}>
                        {latest ? `${latest.value} ${data.unit}` : "—"}
                      </div>
                      {data.history.length > 1 && (
                        <div style={{ height: 50 }}>
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={data.history.map((h, i) => ({ ...h, i, v: Number(String(h.value).replace(",", ".")) }))}>
                              <Line type="monotone" dataKey="v" stroke="var(--steel)" dot={false} strokeWidth={2} />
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
            <Panel style={{ padding: 20, marginBottom: 20 }}>
              <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, marginBottom: 4 }}>KEHITYSRAPORTTI</div>
              <Field label="Tarkastelujakso">
                {[1, 2, 3].map((m) => (
                  <Pill key={m} active={reportRange === m} onClick={() => setReportRange(m)}>
                    {m} kk
                  </Pill>
                ))}
              </Field>
              <button onClick={generateReport} disabled={reportLoading} style={primaryBtn}>
                {reportLoading ? "ANALYSOIDAAN…" : "LUO RAPORTTI"}
              </button>
              <UsageNote usage={usage?.report} />
              {reportError && <div style={{ color: "var(--red)", fontSize: 13, marginTop: 10 }}>{reportError}</div>}
            </Panel>
            {report && (
              <Panel style={{ padding: 22, background: "var(--bg3)" }}>
                <div style={{ fontSize: 12, color: "var(--chalk-dim)", marginBottom: 12 }}>
                  {report.currentCount} treeniä tarkastelujaksolla (edellisellä {report.previousCount})
                </div>
                {["yhteenveto", "vahvuudet", "huomiot", "suositus"].map((k) => (
                  <div key={k} style={{ marginBottom: 16 }}>
                    <div style={{ fontSize: 11, textTransform: "uppercase", color: "var(--rust)" }}>{k}</div>
                    <div style={{ fontSize: 14 }}>{report[k]}</div>
                  </div>
                ))}
              </Panel>
            )}
          </div>
        )}

        <div style={{ textAlign: "center", marginTop: 30 }}>
          <a href="/tietosuoja" style={{ color: "var(--chalk-dim)", fontSize: 12 }}>Tietosuoja</a>
        </div>
      </div>

      {selectedWorkout && (
        <div
          onClick={() => setSelectedWorkout(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.6)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
            zIndex: 50,
          }}
        >
          <div onClick={(e) => e.stopPropagation()} style={{ maxWidth: 560, width: "100%" }}>
            <Panel style={{ padding: 24, background: "var(--bg3)", maxHeight: "80vh", overflowY: "auto" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: "var(--chalk-dim)" }}>
                  {new Date(selectedWorkout.date).toISOString().slice(0, 10)}
                </div>
                <button
                  onClick={() => setSelectedWorkout(null)}
                  style={{ background: "transparent", border: "none", color: "var(--chalk-dim)", fontSize: 18, cursor: "pointer", lineHeight: 1 }}
                >
                  ✕
                </button>
              </div>

              <div style={{ fontSize: 16, marginBottom: 14, whiteSpace: "pre-wrap" }}>{selectedWorkout.desc}</div>

              {selectedWorkout.result && (
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 11, color: "var(--chalk-dim)", textTransform: "uppercase" }}>Tulos</div>
                  <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 15, color: "var(--rust)" }}>{selectedWorkout.result}</div>
                </div>
              )}

              {selectedWorkout.notes && (
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 11, color: "var(--chalk-dim)", textTransform: "uppercase" }}>Muistiinpanot</div>
                  <div style={{ fontSize: 14, fontStyle: "italic", whiteSpace: "pre-wrap" }}>{selectedWorkout.notes}</div>
                </div>
              )}

              {(selectedWorkout.avgHr || selectedWorkout.recovery || selectedWorkout.hrv || selectedWorkout.sleepHrs) && (
                <div>
                  <div style={{ fontSize: 11, color: "var(--chalk-dim)", textTransform: "uppercase", marginBottom: 6 }}>Mittarit</div>
                  <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 13, color: "var(--steel)", display: "flex", gap: 14, flexWrap: "wrap" }}>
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
                style={{
                  marginTop: 20,
                  background: "transparent",
                  border: "1px solid var(--line)",
                  color: "var(--red)",
                  fontSize: 12,
                  padding: "8px 14px",
                  borderRadius: 3,
                  cursor: "pointer",
                }}
              >
                Poista merkintä
              </button>
            </Panel>
          </div>
        </div>
      )}

      {timerWod && <TimerModal wod={timerWod} onClose={() => setTimerWod(null)} />}

      {showSettings && (
        <AccountSettings account={account} onRevokeHealthConsent={() => updateHealthConsent(false)} onClose={() => setShowSettings(false)} />
      )}

      <FeedbackButton page={tab} />
    </div>
  );
}

function PrEntryRow({ entry, unit, editing, onEdit, onCancel, onSave, onDelete }) {
  const [date, setDate] = useState(entry.date);
  const [value, setValue] = useState(entry.value);

  if (editing) {
    return (
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8, alignItems: "center" }}>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          style={{ ...dateInputStyle, padding: "6px 8px", fontSize: 12, flex: "1 1 140px", minWidth: 0 }}
        />
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          style={{ ...inputStyle, padding: "6px 8px", fontSize: 12, width: 70, flex: "0 0 auto" }}
        />
        <button
          onClick={() => onSave(date, value)}
          style={{ background: "var(--rust)", border: "none", color: "var(--bg)", fontSize: 12, padding: "6px 10px", borderRadius: 3, cursor: "pointer" }}
        >
          OK
        </button>
        <button
          onClick={onCancel}
          style={{ background: "transparent", border: "1px solid var(--line)", color: "var(--chalk-dim)", fontSize: 12, padding: "6px 10px", borderRadius: 3, cursor: "pointer" }}
        >
          Peru
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        fontSize: 12,
        fontFamily: "'JetBrains Mono', monospace",
        color: "var(--chalk-dim)",
        marginTop: 6,
      }}
    >
      <span>{entry.date} — {entry.value} {unit}</span>
      <span style={{ display: "flex", gap: 8 }}>
        <button onClick={onEdit} style={{ background: "transparent", border: "none", color: "var(--steel)", cursor: "pointer", fontSize: 12 }}>
          Muokkaa
        </button>
        <button onClick={onDelete} style={{ background: "transparent", border: "none", color: "var(--red)", cursor: "pointer", fontSize: 12 }}>
          Poista
        </button>
      </span>
    </div>
  );
}
