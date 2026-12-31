import { prisma } from "./prisma.js";

export function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

export function isOwner(user) {
  const owner = normalizeEmail(process.env.OWNER_EMAIL);
  return Boolean(owner) && normalizeEmail(user?.email) === owner;
}

// Hakee tai luo käyttäjän kirjautumisen yhteydessä. Kutsuttava vain Googlen vahvistamalla sähköpostilla.
//
// Vanhan datan siirto: ennen kirjautumista kaikki data kerättiin oletuskäyttäjälle (DEFAULT_USER_EMAIL).
// Kun omistaja (OWNER_EMAIL) kirjautuu ensimmäistä kertaa, oletuskäyttäjä nimetään hänelle.
// Siirto voi tapahtua vain kerran: sen jälkeen omistajan sähköpostilla on jo käyttäjä.
export async function findOrCreateUser({ email: rawEmail, name }) {
  const email = normalizeEmail(rawEmail);
  if (!email) throw new Error("Sähköposti puuttuu");
  const nameUpdate = name ? { name } : {};

  if (isOwner({ email })) {
    const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (!existing) {
      const defaultEmail = process.env.DEFAULT_USER_EMAIL || "janne@example.com";
      await prisma.user.updateMany({ where: { email: defaultEmail }, data: { email, ...nameUpdate } });
    }
  }

  return prisma.user.upsert({
    where: { email },
    update: nameUpdate,
    create: { email, name: name || null },
  });
}
