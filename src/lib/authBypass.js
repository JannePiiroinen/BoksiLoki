// KIRJAUTUMINEN ON TOISTAISEKSI POIS KÄYTÖSTÄ (testausvaihe, ennen myyntiä) – myös tuotannossa,
// kuten ennen Google-kirjautumisen lisäämistä.
// Palauta Google-kirjautuminen vaihtamalla arvoksi true. Silloin Verceliin tarvitaan
// GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET ja NEXTAUTH_SECRET.
//
// Kun kirjautuminen on pois, kaikki pyynnöt tehdään yhden kiinteän käyttäjän nimissä:
// omistaja (OWNER_EMAIL) tai vanha oletuskäyttäjä (DEFAULT_USER_EMAIL), ja jos kumpaakaan ei
// löydy, tietokannan ensimmäinen käyttäjä (alkuperäinen oletuskäyttäjä, jolla on kaikki treenidata).
export const LOGIN_ENABLED = false;

export function isAuthDisabled() {
  return !LOGIN_ENABLED;
}
