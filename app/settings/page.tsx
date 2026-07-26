import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DeleteAccountForm } from "./delete-account-form";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const userId = session.user.id;

  // Show the user what data they have before offering deletion
  const [entryCount, assessmentCount] = await Promise.all([
    prisma.journalEntry.count({ where: { userId } }),
    prisma.assessment.count({ where: { userId } }),
  ]);

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true, name: true, createdAt: true },
  });

  return (
    <main className="page" style={{ maxWidth: 560 }}>
      <a href="/" className="breadcrumb">← Home</a>
      <h1 style={{ fontSize: "1.375rem", fontWeight: 600, marginBottom: "0.375rem", color: "var(--text)" }}>
        Account settings
      </h1>
      <p style={{ color: "var(--text-muted)", fontSize: "0.875rem", marginBottom: "2rem" }}>
        Manage your account and personal data.
      </p>

      {/* Account info */}
      <div className="card" style={{ marginBottom: "1.5rem" }}>
        <h2 style={{ fontSize: "0.9375rem", fontWeight: 600, marginBottom: "1rem", color: "var(--text)" }}>
          Your account
        </h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem" }}>
          {[
            { label: "Email", value: user?.email },
            { label: "Name", value: user?.name || "—" },
            { label: "Member since", value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "—" },
          ].map(row => (
            <div key={row.label} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.875rem" }}>
              <span style={{ color: "var(--text-muted)" }}>{row.label}</span>
              <span style={{ color: "var(--text)", fontWeight: 500 }}>{row.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Data summary */}
      <div className="card" style={{ marginBottom: "1.5rem" }}>
        <h2 style={{ fontSize: "0.9375rem", fontWeight: 600, marginBottom: "1rem", color: "var(--text)" }}>
          Your data
        </h2>
        <div style={{ display: "flex", gap: "1rem" }}>
          {[
            { label: "Journal entries", value: entryCount },
            { label: "Assessments", value: assessmentCount },
          ].map(item => (
            <div key={item.label} className="card" style={{ flex: 1, textAlign: "center", background: "var(--bg)" }}>
              <div style={{ fontSize: "1.5rem", fontWeight: 600, color: "var(--blue)" }}>{item.value}</div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>{item.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Delete account — intentionally at the bottom, visually distinct */}
      <div style={{ border: "1px solid #F5C6C3", borderRadius: 12, padding: "1.5rem", background: "var(--crisis-light)" }}>
        <h2 style={{ fontSize: "0.9375rem", fontWeight: 600, marginBottom: "0.5rem", color: "var(--crisis)" }}>
          Delete account
        </h2>
        <p style={{ fontSize: "0.875rem", color: "var(--text-muted)", marginBottom: "1.25rem", lineHeight: 1.65 }}>
          This permanently deletes your account and all associated data — journal entries, assessments, patterns, and everything else. This cannot be undone.
        </p>
        <DeleteAccountForm entryCount={entryCount} />
      </div>
    </main>
  );
}
