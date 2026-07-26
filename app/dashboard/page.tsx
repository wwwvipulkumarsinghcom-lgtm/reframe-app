import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const userId = session.user.id;

  const entryDistortions = await prisma.entryDistortion.findMany({
    where: { entry: { userId } },
    include: { distortion: true },
  });

  const allDistortions = await prisma.distortion.findMany();

  const recentEntries = await prisma.journalEntry.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 14,
    select: { moodRating: true, createdAt: true },
  });

  const totalEntries = await prisma.journalEntry.count({ where: { userId } });
  const latestAssessment = await prisma.assessment.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });

  const freq: Record<string, { name: string; count: number }> = {};
  for (const ed of entryDistortions) {
    const name = ed.distortion.name;
    if (!freq[name]) freq[name] = { name, count: 0 };
    freq[name].count++;
  }
  const sorted = Object.values(freq).sort((a, b) => b.count - a.count);
  const maxCount = sorted[0]?.count || 1;

  const moodEntries = recentEntries.filter(e => e.moodRating !== null);
  const avgMood = moodEntries.length > 0
    ? (moodEntries.reduce((s, e) => s + (e.moodRating ?? 0), 0) / moodEntries.length).toFixed(1)
    : null;

  const baselineScores = latestAssessment
    ? (latestAssessment.baselineScores as Record<string, number>)
    : null;

  return (
    <main className="page-wide">
      <div style={{ marginBottom: "2.5rem", display: "flex", alignItems: "baseline", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" }}>
        <div>
          <a href="/" className="breadcrumb">← Home</a>
          <h1 style={{ fontSize: "1.375rem", fontWeight: 600, color: "var(--text)" }}>My patterns</h1>
          <p style={{ color: "var(--text-muted)", fontSize: "0.875rem", marginTop: "0.25rem" }}>
            Understanding how your mind works over time
          </p>
        </div>
        <a href="/journal" className="btn-journal">✏️ New entry</a>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
        {[
          { label: "Journal entries", value: totalEntries, color: "var(--blue)" },
          { label: "Patterns flagged", value: entryDistortions.length, color: "var(--green)" },
          { label: "Avg mood (14d)", value: avgMood ? `${avgMood}/10` : "—", color: "var(--peach-dark)" },
        ].map(stat => (
          <div key={stat.label} className="card" style={{ textAlign: "center" }}>
            <div style={{ fontSize: "1.875rem", fontWeight: 600, color: stat.color }}>{stat.value}</div>
            <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "0.375rem" }}>{stat.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
        {/* Distortion frequency */}
        <div className="card">
          <h2 style={{ fontSize: "0.9375rem", fontWeight: 600, marginBottom: "0.375rem", color: "var(--text)" }}>Most common patterns</h2>
          <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "1.25rem" }}>From your journal entries</p>
          {sorted.length === 0 ? (
            <div style={{ textAlign: "center", padding: "1.5rem 0" }}>
              <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginBottom: "1rem" }}>
                No patterns detected yet.
              </p>
              <a href="/journal" className="btn-journal" style={{ fontSize: "0.85rem" }}>Write your first entry</a>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}>
              {sorted.map(({ name, count }) => (
                <div key={name}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.3rem" }}>
                    <span style={{ fontSize: "0.875rem", color: "var(--text)" }}>{name}</span>
                    <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{count}×</span>
                  </div>
                  <div style={{ height: 7, background: "var(--border)", borderRadius: 4 }}>
                    <div style={{ height: 7, background: "var(--green)", borderRadius: 4, width: `${(count / maxCount) * 100}%`, transition: "width 0.4s ease", opacity: 0.8 }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Baseline snapshot */}
        <div className="card">
          <h2 style={{ fontSize: "0.9375rem", fontWeight: 600, marginBottom: "0.375rem", color: "var(--text)" }}>Baseline snapshot</h2>
          <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "1.25rem" }}>From your self-assessment</p>
          {!baselineScores ? (
            <div style={{ textAlign: "center", padding: "1rem 0" }}>
              <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginBottom: "1rem" }}>
                No baseline taken yet.
              </p>
              <a href="/assessment" className="btn-ghost" style={{ fontSize: "0.875rem" }}>Take it now</a>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {Object.entries(baselineScores)
                .sort(([, a], [, b]) => (b as number) - (a as number))
                .slice(0, 5)
                .map(([id, score]) => {
                  const name = allDistortions.find(d => d.id === id)?.name ?? id.slice(0, 8) + "…";
                  return (
                    <div key={id}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.25rem" }}>
                        <span style={{ fontSize: "0.8125rem", color: "var(--text)" }}>{name}</span>
                        <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{score as number}%</span>
                      </div>
                      <div style={{ height: 6, background: "var(--border)", borderRadius: 3 }}>
                        <div style={{ height: 6, background: "var(--blue-mid)", borderRadius: 3, width: `${score}%`, border: "1px solid var(--blue)" }} />
                      </div>
                    </div>
                  );
                })}
              <a href="/assessment" style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "0.5rem", textDecoration: "underline" }}>Retake assessment</a>
            </div>
          )}
        </div>
      </div>

      {/* Mood timeline */}
      {recentEntries.length > 0 && (
        <div className="card" style={{ marginTop: "1.5rem" }}>
          <h2 style={{ fontSize: "0.9375rem", fontWeight: 600, marginBottom: "0.375rem", color: "var(--text)" }}>Mood over time</h2>
          <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "1.25rem" }}>Last {recentEntries.length} entries</p>
          <div style={{ display: "flex", alignItems: "flex-end", gap: "6px", height: 72 }}>
            {recentEntries.slice().reverse().map((entry, i) => {
              const mood = entry.moodRating ?? 5;
              const heightPct = (mood / 10) * 100;
              const color = mood >= 7 ? "var(--green)" : mood >= 4 ? "var(--blue)" : "var(--peach-dark)";
              return (
                <div key={i} title={`Mood: ${mood}/10`} style={{ flex: 1, height: `${heightPct}%`, background: color, borderRadius: "4px 4px 0 0", opacity: 0.75, minHeight: 4, transition: "height 0.3s ease" }} />
              );
            })}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: "0.5rem" }}>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>← Oldest</span>
            <div style={{ display: "flex", gap: "1rem", fontSize: "0.7rem", color: "var(--text-muted)" }}>
              <span style={{ color: "var(--green)" }}>● High (7–10)</span>
              <span style={{ color: "var(--blue)" }}>● Mid (4–6)</span>
              <span style={{ color: "var(--peach-dark)" }}>● Low (1–3)</span>
            </div>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Latest →</span>
          </div>
        </div>
      )}
    </main>
  );
}
