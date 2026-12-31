import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, unauthorized } from "@/lib/currentUser";
import { getStripe } from "@/lib/stripe";
import { isAuthDisabled } from "@/lib/authBypass";

// Kirjautuneen käyttäjän perustiedot käyttöliittymälle.
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    return NextResponse.json({
      account: { name: user.name, email: user.email, healthConsentAt: user.healthConsentAt },
    });
  } catch (err) {
    console.error("Tilin tietojen haku epäonnistui", err);
    return NextResponse.json({ error: "Tilin tietojen haku epäonnistui" }, { status: 500 });
  }
}

// Poistaa käyttäjän. Treenit, ennätykset, käyttötapahtumat ja palautteet poistuvat mukana (onDelete: Cascade).
export async function DELETE(request) {
  // Ilman kirjautumista kuka tahansa linkin tietävä voisi poistaa kiinteän käyttäjän datan.
  if (isAuthDisabled()) {
    return NextResponse.json({ error: "Tilin poisto ei ole käytössä, kun kirjautuminen on pois päältä." }, { status: 403 });
  }
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();

    const body = await request.json().catch(() => null);
    if (body?.confirm !== "POISTA") {
      return NextResponse.json({ error: "Vahvista poisto kirjoittamalla POISTA" }, { status: 400 });
    }

    // Tilaus perutaan ennen poistoa, ettei veloitus jatku ilman tiliä.
    // Jos peruminen epäonnistuu, tiliä ei poisteta.
    if (user.stripeSubscriptionId && user.subscriptionStatus !== "canceled") {
      try {
        await getStripe().subscriptions.cancel(user.stripeSubscriptionId);
      } catch (err) {
        if (err?.code !== "resource_missing") {
          console.error("Tilauksen peruminen epäonnistui", err?.code || err?.type);
          return NextResponse.json(
            { error: "Tilauksen peruminen epäonnistui, joten tiliä ei poistettu. Yritä myöhemmin uudelleen." },
            { status: 502 }
          );
        }
      }
    }

    await prisma.user.deleteMany({ where: { id: user.id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Tilin poisto epäonnistui", err);
    return NextResponse.json({ error: "Tilin poisto epäonnistui" }, { status: 500 });
  }
}
