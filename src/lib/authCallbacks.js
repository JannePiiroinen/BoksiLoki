import { findOrCreateUser } from "./userAccount.js";

// Vain Googlen vahvistama sähköposti kelpaa, koska käyttäjä tunnistetaan sähköpostin perusteella.
export async function signIn({ account, profile }) {
  return account?.provider === "google" && profile?.email_verified === true && Boolean(profile?.email);
}

// JWT:hen tallennetaan vain käyttäjän id - ei sähköpostia, nimeä, kuvaa tai Googlen tokeneita.
export async function jwt({ token, account, profile }) {
  if (account && profile) {
    const user = await findOrCreateUser({ email: profile.email, name: profile.name });
    return { id: user.id };
  }
  return { id: token.id };
}

export async function session({ session, token }) {
  return { expires: session.expires, user: { id: token.id } };
}
