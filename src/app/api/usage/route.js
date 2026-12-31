import { NextResponse } from "next/server";
import { getCurrentUser, unauthorized } from "@/lib/currentUser";
import { getMonthlyUsage } from "@/lib/usageLimit";

// Kuluvan kalenterikuukauden AI-käyttö ja rajat per laji: { usage: { wod: { used, limit }, ... } }
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();

    const usage = await getMonthlyUsage(user.id);
    return NextResponse.json({ usage });
  } catch (err) {
    return NextResponse.json({ error: "Käyttötietojen haku epäonnistui", detail: String(err) }, { status: 500 });
  }
}
