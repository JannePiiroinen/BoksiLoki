// KIRJAUTUMINEN ON TOISTAISEKSI POIS KÄYTÖSTÄ ESIKATSELUISSA JA PAIKALLISESTI (testausvaihe).
// Tuotannossa (Vercelin Production) Google-kirjautuminen on aina päällä.
// Palauta kirjautuminen kaikkialle vaihtamalla arvoksi true.
//
// Kun kirjautuminen on pois, kaikki pyynnöt tehdään yhden kiinteän käyttäjän nimissä:
// omistaja (OWNER_EMAIL) tai vanha oletuskäyttäjä (DEFAULT_USER_EMAIL), ja jos kumpaakaan ei
// löydy, tietokannan ensimmäinen käyttäjä (alkuperäinen oletuskäyttäjä, jolla on kaikki treenidata).
// Ympäristömuuttujia ei tarvitse lisätä: Vercel asettaa VERCEL- ja VERCEL_ENV-muuttujat itse.
export const LOGIN_ENABLED = false;

export function isAuthDisabled() {
  if (LOGIN_ENABLED) return false;
  // Ei Vercelissä = oma kone. Vercelissä vain esikatselu tai development; jos ympäristöä ei
  // tunnisteta, kirjautuminen pysyy päällä (turvallinen oletus).
  if (!process.env.VERCEL) return true;
  return process.env.VERCEL_ENV === "preview" || process.env.VERCEL_ENV === "development";
}
