import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/currentUser";
import { isOwner } from "@/lib/userAccount";
import { prisma } from "@/lib/prisma";
import { Panel, Chip, sectionTitle, labelStyle, mutedText } from "@/components/ui";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Palautteet — BoksiLoki",
};

const PAGE_LABELS = { plan: "Treeni", log: "Loki", prs: "Ennätykset", report: "Raportti" };

export default async function FeedbackAdminPage() {
  const user = await getCurrentUser();
  if (!user || !isOwner(user)) notFound();

  const feedback = await prisma.feedback.findMany({
    orderBy: { createdAt: "desc" },
    include: { user: { select: { email: true } } },
  });

  return (
    <div style={{ minHeight: "100vh", padding: "16px 16px 60px" }}>
      <div style={{ maxWidth: 780, margin: "0 auto" }}>
        <a href="/" style={{ display: "inline-block", lineHeight: "44px", fontSize: 14 }}>
          &larr; Takaisin
        </a>
        <h1 style={{ ...sectionTitle, fontSize: 40, lineHeight: 1, margin: "4px 0 18px", display: "flex", alignItems: "center", gap: 12 }}>
          Palautteet <Chip style={{ fontSize: 20 }}>{feedback.length}</Chip>
        </h1>
        {feedback.length === 0 && <div style={mutedText}>Ei vielä palautteita.</div>}
        {feedback.length > 0 && (
          <Panel style={{ padding: "2px 18px" }}>
            {feedback.map((f, i) => (
              <div key={f.id} style={{ padding: "14px 0", borderTop: i === 0 ? "none" : "2px solid var(--ink)" }}>
                <div style={{ ...labelStyle, fontSize: 13, marginBottom: 6, overflowWrap: "anywhere" }}>
                  {f.createdAt.toLocaleString("fi-FI", { timeZone: "Europe/Helsinki", dateStyle: "short", timeStyle: "short" })}
                  {" · "}
                  {PAGE_LABELS[f.page] || "—"}
                  {" · "}
                  {f.user.email.split("@")[0]}
                </div>
                <div style={{ fontSize: 15, lineHeight: 1.5, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{f.text}</div>
              </div>
            ))}
          </Panel>
        )}
      </div>
    </div>
  );
}
