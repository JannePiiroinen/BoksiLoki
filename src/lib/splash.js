// Avausanimaatio näytetään kerran per istunto. Tämä skripti ajetaan <head>-osiossa ennen
// ensimmäistä piirtoa: jos splash on jo nähty, <html> saa luokan joka piilottaa sen CSS:llä.
export const SPLASH_SEEN_KEY = "boksiloki_splash_seen";

export const SPLASH_SEEN_SCRIPT = `try{if(sessionStorage.getItem("${SPLASH_SEEN_KEY}")){document.documentElement.classList.add("bl-splash-seen")}}catch(e){}`;
