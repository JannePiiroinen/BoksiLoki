import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "./auth";
import { prisma } from "./prisma";
import { isAuthDisabled } from "./authBypass";

// Palauttaa kirjautuneen käyttäjän tietokannasta tai null.
// null myös silloin, kun istunto on voimassa mutta tili on poistettu.
export async function getCurrentUser() {
  if (isAuthDisabled()) return findFixedUser();
  const session = await getServerSession(authOptions);
  const id = session?.user?.id;
  if (!id) return null;
  return prisma.user.findUnique({ where: { id } });
}

export function unauthorized() {
  return NextResponse.json({ error: "Kirjaudu sisään" }, { status: 401 });
}

// Kiinteä käyttäjä, kun kirjautuminen on pois käytöstä (ks. authBypass.js).
async function findFixedUser() {
  const emails = [process.env.OWNER_EMAIL, process.env.DEFAULT_USER_EMAIL, "janne@example.com"]
    .map((e) => String(e || "").trim().toLowerCase())
    .filter(Boolean);
  for (const email of emails) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (user) return user;
  }
  return prisma.user.findFirst({ orderBy: { createdAt: "asc" } });
}
