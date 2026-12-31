import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "./auth";
import { prisma } from "./prisma";

// Palauttaa kirjautuneen käyttäjän tietokannasta tai null.
// null myös silloin, kun istunto on voimassa mutta tili on poistettu.
export async function getCurrentUser() {
  const session = await getServerSession(authOptions);
  const id = session?.user?.id;
  if (!id) return null;
  return prisma.user.findUnique({ where: { id } });
}

export function unauthorized() {
  return NextResponse.json({ error: "Kirjaudu sisään" }, { status: 401 });
}
