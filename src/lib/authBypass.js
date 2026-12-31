// KIRJAUTUMISEN OHITUS esikatselua varten (Google-kirjautuminen ei toimi Vercelin Preview-osoitteissa).
// Päällä vain kun AUTH_DISABLED=1 JA ympäristö ei ole Vercelin tuotanto. Silloin kaikki pyynnöt
// tehdään yhden kiinteän käyttäjän nimissä: omistaja (OWNER_EMAIL), tai jos sitä ei vielä ole,
// vanha oletuskäyttäjä (DEFAULT_USER_EMAIL). Uutta käyttäjää ei luoda.
// Huom. kuka tahansa esikatselulinkin tietävä näkee tämän käyttäjän datan - pidä Vercelin
// Deployment Protection päällä esikatseluille.
export function isAuthDisabled() {
  const value = String(process.env.AUTH_DISABLED || "").trim().toLowerCase();
  return ["1", "true", "yes", "on"].includes(value) && process.env.VERCEL_ENV !== "production";
}

export function fixedUserEmails() {
  return [process.env.OWNER_EMAIL, process.env.DEFAULT_USER_EMAIL]
    .map((e) => String(e || "").trim().toLowerCase())
    .filter(Boolean);
}
