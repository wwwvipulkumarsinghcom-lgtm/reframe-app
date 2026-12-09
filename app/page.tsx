export const dynamic = "force-dynamic";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SignOutButton } from "./sign-out-button";

export default async function Home() {
  const session = await getServerSession(authOptions);
  const distortionCount = await prisma.distortion.count();

  return (
    <main className="page">
      <div style={{ marginBottom: "3rem" }}>
        <h1 style={{ fontSize: "1.625rem", fontWeight: 600, marginBottom: "0.5rem", color: "var(--text)" }}>
          UNTANGLE
        </h1>
        <p style={{ color: "var(--text-muted)", fontSize: "0.9375rem", maxWidth: 420 }}>
          A quiet space to understand your thinking patterns — grounded in cognitive behavioural therapy.
        </p>
      </div>

      {session?.user ? (
        <div className="card" style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          <p style={{ fontSize: "0.875rem", color: "var(--text-muted)" }}>
            Welcome back, <strong style={{ color: "var(--text)" }}>{session.user.name || session.user.email}</strong>
          </p>

          <div>
            <a href="/journal" className="btn-journal" style={{ display: "block", textAlign: "center", marginBottom: "0.75rem" }}>
              ✏️ Write in your journal
            </a>
            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", textAlign: "center" }}>
              Your most important daily habit
            </p>
          </div>

          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            <a href="/dashboard" className="btn-ghost" style={{ flex: 1, textAlign: "center" }}>📊 My patterns</a>
            <a href="/assessment" className="btn-ghost" style={{ flex: 1, textAlign: "center" }}>📋 Baseline check-in</a>
          </div>

          <div style={{ borderTop: "1px solid var(--border)", paddingTop: "1rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <a href="/settings" style={{ fontSize: "0.8125rem", color: "var(--text-muted)", textDecoration: "underline" }}>
              Account settings
            </a>
            <SignOutButton />
          </div>
        </div>
      ) : (
        <div className="card" style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          <p style={{ color: "var(--text-muted)", fontSize: "0.9375rem", lineHeight: 1.7 }}>
            Track your thinking patterns over time through guided journaling. Understand yourself better — one entry at a time.
          </p>
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            <a href="/signup" className="btn-journal">Get started — it is free</a>
            <a href="/login" className="btn-ghost">Log in</a>
          </div>
          <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
            {distortionCount} CBT patterns tracked · Built on evidence-based therapy
          </p>
        </div>
      )}
    </main>
  );
}
