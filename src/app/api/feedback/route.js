import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, unauthorized } from "@/lib/currentUser";

const MAX_LENGTH = 2000;
const MAX_PER_HOUR = 10;
const HOUR_MS = 60 * 60 * 1000;
const PAGES = ["plan", "log", "prs", "report"];

export async function POST(request) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();

    const body = await request.json().catch(() => null);
    const text = typeof body?.text === "string" ? body.text.trim() : "";
    if (!text) return NextResponse.json({ error: "Kirjoita palaute ensin" }, { status: 400 });
    if (text.length > MAX_LENGTH) {
      return NextResponse.json({ error: `Palaute on liian pitkä (enintään ${MAX_LENGTH} merkkiä)` }, { status: 400 });
    }
    const page = PAGES.includes(body.page) ? body.page : null;

    // Lukko estää rajan ohittamisen samanaikaisilla pyynnöillä.
    const saved = await prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`feedback:${user.id}`}))`;
      const recent = await tx.feedback.count({
        where: { userId: user.id, createdAt: { gte: new Date(Date.now() - HOUR_MS) } },
      });
      if (recent >= MAX_PER_HOUR) return false;
      await tx.feedback.create({ data: { userId: user.id, text, page } });
      return true;
    });
    if (!saved) {
      return NextResponse.json({ error: "Olet lähettänyt jo monta palautetta. Yritä tunnin päästä uudelleen." }, { status: 429 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Palautteen tallennus epäonnistui", err);
    return NextResponse.json({ error: "Palautteen tallennus epäonnistui" }, { status: 500 });
  }
}
