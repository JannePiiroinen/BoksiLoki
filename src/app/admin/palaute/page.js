import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/currentUser";
import { isOwner } from "@/lib/userAccount";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Palautteet — BoksiLoki",
};

const PAGE_LABELS = { plan: "Luo WOD", log: "Loki", prs: "Ennätykset", report: "Raportti" };

export default async function FeedbackAdminPage() {
  const user = await getCurrentUser();
  if (!user || !isOwner(user)) notFound();

  const feedback = await prisma.feedback.findMany({
    orderBy: { createdAt: "desc" },
    include: { user: { select: { email: true } } },
  });

  return (
    <div style={{ minHeight: "100vh", padding: "24px 16px 60px" }}>
      <div style={{ maxWidth: 780, margin: "0 auto" }}>
        <a href="/" style={{ color: "var(--chalk-dim)", fontSize: 12 }}>
          &larr; Takaisin
        </a>
        <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 36, margin: "8px 0 16px" }}>
          PALAUTTEET <span style={{ color: "var(--rust)" }}>{feedback.length}</span>
        </div>
        {feedback.length === 0 && <div style={{ color: "var(--chalk-dim)", fontSize: 14 }}>Ei vielä palautteita.</div>}
        {feedback.map((f) => (
          <div key={f.id} style={{ background: "var(--bg2)", border: "1px solid var(--line)", borderRadius: 4, padding: 16, marginBottom: 10 }}>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: "var(--chalk-dim)", marginBottom: 6, overflowWrap: "anywhere" }}>
              {f.createdAt.toLocaleString("fi-FI", { timeZone: "Europe/Helsinki", dateStyle: "short", timeStyle: "short" })}
              {" · "}
              {PAGE_LABELS[f.page] || "—"}
              {" · "}
              {f.user.email.split("@")[0]}
            </div>
            <div style={{ fontSize: 14, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{f.text}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
