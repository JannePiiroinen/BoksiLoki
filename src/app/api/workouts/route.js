import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, unauthorized } from "@/lib/currentUser";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();

    const workouts = await prisma.workout.findMany({
      where: { userId: user.id },
      orderBy: { date: "desc" },
    });
    return NextResponse.json({ workouts });
  } catch (err) {
    return NextResponse.json({ error: "Treenien haku epäonnistui", detail: String(err) }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();

    const body = await request.json();
    // Terveysmittareita ei tallenneta ilman voimassa olevaa suostumusta, vaikka pyynnössä olisi niitä.
    const health = user.healthConsentAt ? body : {};

    const workout = await prisma.workout.create({
      data: {
        userId: user.id,
        date: new Date(body.date),
        desc: body.desc,
        result: body.result || null,
        notes: body.notes || null,
        focus: body.focus || null,
        restHr: health.restHr ? Number(health.restHr) : null,
        avgHr: health.avgHr ? Number(health.avgHr) : null,
        recovery: health.recovery || null,
        hrv: health.hrv ? Number(health.hrv) : null,
        sleepHrs: health.sleepHrs ? Number(health.sleepHrs) : null,
        rpe: health.rpe ? Number(health.rpe) : null,
      },
    });

    return NextResponse.json({ workout });
  } catch (err) {
    return NextResponse.json({ error: "Treenin tallennus epäonnistui", detail: String(err) }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id puuttuu" }, { status: 400 });

    const { count } = await prisma.workout.deleteMany({ where: { id, userId: user.id } });
    if (count === 0) return NextResponse.json({ error: "Merkintää ei löytynyt" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: "Poisto epäonnistui", detail: String(err) }, { status: 500 });
  }
}
