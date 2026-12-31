import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, unauthorized } from "@/lib/currentUser";

async function setConsent(value) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    await prisma.user.update({ where: { id: user.id }, data: { healthConsentAt: value } });
    return NextResponse.json({ healthConsentAt: value });
  } catch (err) {
    console.error("Suostumuksen tallennus epäonnistui", err);
    return NextResponse.json({ error: "Suostumuksen tallennus epäonnistui" }, { status: 500 });
  }
}

// Suostumus annetaan
export async function POST() {
  return setConsent(new Date());
}

// Suostumus perutaan. Aiemmin tallennettuja mittareita ei poisteta, mutta niitä ei enää lähetetä tekoälylle.
export async function DELETE() {
  return setConsent(null);
}
