import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { JournalForm } from "./journal-form";

export const dynamic = "force-dynamic";

export default async function JournalPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const entries = await prisma.journalEntry.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 20,
    include: {
      distortions: { include: { distortion: true } },
    },
  });

  return (
    <main className="page">
      <div style={{ marginBottom: "2rem", display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <div>
          <a href="/" style={{ color: "var(--text-muted)", fontSize: "0.875rem", textDecoration: "none" }}>← Home</a>
          <h1 style={{ fontSize: "1.375rem", fontWeight: 600, marginTop: "0.5rem" }}>Journal</h1>
        </div>
        <a href="/dashboard" style={{ fontSize: "0.875rem", color: "var(--text-muted)", textDecoration: "underline" }}>My patterns</a>
      </div>

      <div className="card" style={{ marginBottom: "2.5rem" }}>
        <JournalForm />
      </div>

      {entries.length > 0 && (
        <div>
          <h2 style={{ fontSize: "0.9375rem", fontWeight: 600, marginBottom: "1.25rem", color: "var(--text-muted)" }}>Past entries</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {entries.map(entry => (
              <div key={entry.id} className="card">
                <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "0.75rem" }}>
                  {new Date(entry.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                  {entry.moodRating && <span style={{ marginLeft: "0.75rem" }}>Mood: {entry.moodRating}/10</span>}
                </div>
                <p style={{ marginBottom: entry.aiResponse ? "1rem" : 0, fontSize: "0.9375rem", lineHeight: 1.65 }}>{entry.content}</p>
                {entry.aiResponse && (
                  <div className="reflection">{entry.aiResponse}</div>
                )}
                {entry.distortions.length > 0 && (
                  <div style={{ marginTop: "0.875rem", display: "flex", flexWrap: "wrap", gap: "0.375rem" }}>
                    {entry.distortions.map(ed => (
                      <span key={ed.distortionId} className="tag">{ed.distortion.name}</span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
