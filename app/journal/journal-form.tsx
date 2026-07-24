"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function JournalForm() {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [moodRating, setMoodRating] = useState(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await fetch("/api/journal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content, moodRating }),
    });
    setLoading(false);
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Something went wrong.");
      return;
    }
    setContent("");
    setMoodRating(5);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      <div>
        <label className="label">What's on your mind?</label>
        <textarea
          className="input"
          required
          rows={6}
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder="Write freely — this is just for you."
          style={{ resize: "vertical", lineHeight: 1.7 }}
        />
        <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.25rem", textAlign: "right" }}>
          {content.length}/5000
        </p>
      </div>
      <div>
        <label className="label">Mood right now: <strong>{moodRating}/10</strong></label>
        <input
          type="range"
          min={1}
          max={10}
          value={moodRating}
          onChange={e => setMoodRating(Number(e.target.value))}
          style={{ width: "100%", accentColor: "var(--accent)" }}
        />
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", color: "var(--text-muted)" }}>
          <span>Low</span><span>High</span>
        </div>
      </div>
      {error && <p className="error-msg">{error}</p>}
      <button type="submit" className="btn-primary" disabled={loading || content.trim().length < 3}>
        {loading ? "Saving…" : "Save entry"}
      </button>
    </form>
  );
}
