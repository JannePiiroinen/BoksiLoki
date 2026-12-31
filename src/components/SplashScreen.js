"use client";

import { useEffect, useState } from "react";
import Logo from "@/components/Logo";
import { SPLASH_SEEN_KEY } from "@/lib/splash";

// Avausanimaatio. Sovellus renderöidään normaalisti peiton takana, joten splash ei viivästä latausta.
// Animaatio ja häivytys ovat puhdasta CSS:ää (globals.css); tämä komponentti vain merkitsee splashin
// nähdyksi ja poistaa peiton DOM:ista animaation jälkeen.
const TOTAL_MS = 1700;
const REDUCED_MS = 450;

export default function SplashScreen() {
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (document.documentElement.classList.contains("bl-splash-seen")) {
      setGone(true);
      return;
    }
    try {
      sessionStorage.setItem(SPLASH_SEEN_KEY, "1");
    } catch {
      // sessionStorage ei käytettävissä (esim. yksityinen selaus) - splash näytetään silloin joka latauksella
    }
    let reduced = false;
    try {
      reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch {
      // matchMedia puuttuu
    }
    const id = setTimeout(() => setGone(true), reduced ? REDUCED_MS : TOTAL_MS);
    return () => clearTimeout(id);
  }, []);

  if (gone) return null;

  return (
    <div className="bl-splash" aria-hidden="true">
      <Logo size={84} className="bl-splash-logo" />
      <div className="bl-splash-word bl-splash-boksi">BOKSI</div>
      <div className="bl-splash-word bl-splash-loki">LOKI</div>
      <div className="bl-splash-line" />
      <div className="bl-splash-hint">WOD · LOKI · ENNÄTYKSET</div>
    </div>
  );
}
