"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";

export function DeleteAccountForm({ entryCount }: { entryCount: number }) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmText, setConfirmText] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const CONFIRM_PHRASE = "delete my account";
  const canSubmit = confirmText === CONFIRM_PHRASE && password.length >= 11;

  async function handleDelete(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setError("");
    setLoading(true);

    const res = await fetch("/api/account", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Something went wrong.");
      return;
    }

    // Sign out and redirect to home after successful deletion
    await signOut({ callbackUrl: "/" });
  }

  if (!showConfirm) {
    return (
      <button
        onClick={() => setShowConfirm(true)}
        style={{
          background: "none",
          border: "1px solid var(--crisis)",
          color: "var(--crisis)",
          borderRadius: 8,
          padding: "0.5rem 1rem",
          fontSize: "0.875rem",
          fontWeight: 500,
          cursor: "pointer",
        }}
      >
        Delete my account
      </button>
    );
  }

  return (
    <form onSubmit={handleDelete} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      <div style={{ background: "#FEF3E6", border: "1px solid #F5CCAA", borderRadius: 8, padding: "0.875rem", fontSize: "0.875rem", color: "#8B4513" }}>
        ⚠️ You have <strong>{entryCount}</strong> journal {entryCount === 1 ? "entry" : "entries"} that will be permanently deleted.
      </div>

      <div>
        <label className="label">
          Type <strong>"{CONFIRM_PHRASE}"</strong> to confirm
        </label>
        <input
          className="input"
          type="text"
          value={confirmText}
          onChange={e => setConfirmText(e.target.value)}
          placeholder={CONFIRM_PHRASE}
          autoComplete="off"
        />
      </div>

      <div>
        <label className="label">Enter your password to confirm</label>
        <input
          className="input"
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="Your current password"
          autoComplete="current-password"
        />
      </div>

      {error && (
        <div className="error-msg">{error}</div>
      )}

      <div style={{ display: "flex", gap: "0.75rem" }}>
        <button
          type="submit"
          disabled={!canSubmit || loading}
          style={{
            background: canSubmit ? "var(--crisis)" : "#D5A5A3",
            color: "#fff",
            border: "none",
            borderRadius: 8,
            padding: "0.6rem 1.25rem",
            fontSize: "0.875rem",
            fontWeight: 500,
            cursor: canSubmit ? "pointer" : "not-allowed",
            transition: "background 0.15s",
          }}
        >
          {loading ? "Deleting…" : "Permanently delete account"}
        </button>
        <button
          type="button"
          onClick={() => { setShowConfirm(false); setPassword(""); setConfirmText(""); setError(""); }}
          className="btn-ghost"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
