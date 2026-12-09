"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await fetch("/api/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error || "Something went wrong."); setLoading(false); return; }
    const signInRes = await signIn("credentials", { email, password, redirect: false });
    setLoading(false);
    if (signInRes?.error) { router.push("/login"); return; }
    router.push("/");
    router.refresh();
  }

  return (
    <main className="page" style={{ maxWidth: 420 }}>
      <div style={{ marginBottom: "2rem" }}>
        <a href="/" style={{ color: "var(--text-muted)", fontSize: "0.875rem", textDecoration: "none" }}>← UNTANGLE</a>
        <h1 style={{ fontSize: "1.375rem", fontWeight: 600, marginTop: "1.25rem" }}>Create your account</h1>
      </div>
      <div className="card">
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label className="label">Name <span style={{ fontWeight: 400 }}>(optional)</span></label>
            <input className="input" type="text" value={name} onChange={e => setName(e.target.value)} />
          </div>
          <div>
            <label className="label">Email</label>
            <input className="input" type="email" required value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="label">Password</label>
            <div style={{ position: "relative" }}>
              <input className="input" type={showPassword ? "text" : "password"} required minLength={11} value={password} onChange={e => setPassword(e.target.value)} style={{ paddingRight: "3.5rem" }} />
              <button type="button" onClick={() => setShowPassword(v => !v)} style={{ position: "absolute", right: "0.75rem", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "var(--text-muted)", fontSize: "0.8rem", cursor: "pointer" }}>
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "0.375rem" }}>At least 11 characters.</p>
          </div>
          {error && <p className="error-msg">{error}</p>}
          <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: "0.25rem" }}>
            {loading ? "Creating account…" : "Sign up"}
          </button>
        </form>
      </div>
      <p style={{ marginTop: "1rem", fontSize: "0.875rem", color: "var(--text-muted)" }}>
        Already have an account? <a href="/login" style={{ color: "var(--accent)", textDecoration: "underline" }}>Log in</a>
      </p>
    </main>
  );
}
