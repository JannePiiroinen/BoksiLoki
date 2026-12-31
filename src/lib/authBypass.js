// KIRJAUTUMINEN ON TOISTAISEKSI POIS KÄYTÖSTÄ (testausvaihe, ennen myyntiä).
// Palauta Google-kirjautuminen vaihtamalla arvoksi true.
//
// Kun kirjautuminen on pois, kaikki pyynnöt tehdään yhden kiinteän käyttäjän nimissä:
// omistaja (OWNER_EMAIL) tai vanha oletuskäyttäjä (DEFAULT_USER_EMAIL), ja jos kumpaakaan ei
// löydy, tietokannan ensimmäinen käyttäjä (alkuperäinen oletuskäyttäjä, jolla on kaikki treenidata).
// Ympäristömuuttujia ei tarvita. Uutta käyttäjää ei luoda.
export const LOGIN_ENABLED = false;

export function isAuthDisabled() {
  return !LOGIN_ENABLED;
}
