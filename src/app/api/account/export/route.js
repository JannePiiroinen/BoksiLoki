import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, unauthorized } from "@/lib/currentUser";

// Kaikki kirjautuneen käyttäjän tiedot JSON-tiedostona (tietojen siirrettävyys).
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();

    const data = await prisma.user.findUnique({
      where: { id: user.id },
      include: {
        workouts: { orderBy: { date: "asc" } },
        records: { orderBy: { date: "asc" } },
        usage: { orderBy: { createdAt: "asc" } },
        feedback: { orderBy: { createdAt: "asc" } },
      },
    });
    const body = JSON.stringify({ exportedAt: new Date().toISOString(), user: data }, null, 2);
    const date = new Date().toISOString().slice(0, 10);
    return new NextResponse(body, {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="boksiloki-tiedot-${date}.json"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("Tietojen vienti epäonnistui", err);
    return NextResponse.json({ error: "Tietojen lataus epäonnistui" }, { status: 500 });
  }
}
