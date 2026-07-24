"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Question = {
  distortionId: string;
  distortionName: string;
  statement: string;
};

const SCALE = [
  { value: 1, label: "Never true" },
  { value: 2, label: "Rarely true" },
  { value: 3, label: "Sometimes true" },
  { value: 4, label: "Often true" },
  { value: 5, label: "Almost always true" },
];

export function AssessmentForm({ questions }: { questions: Question[] }) {
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const allAnswered = questions.every((q) => answers[q.distortionId] != null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!allAnswered) {
      setError("Please answer every statement before submitting.");
      return;
    }

    setLoading(true);
    const res = await fetch("/api/assessment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ responses: answers }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Something went wrong. Please try again.");
      return;
    }

    router.push("/assessment/results");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {questions.map((q, i) => (
        <div key={q.distortionId}>
          <p className="mb-3 font-medium">
            {i + 1}. {q.statement}
          </p>
          <div className="flex flex-wrap gap-2">
            {SCALE.map((s) => (
              <label
                key={s.value}
                className={`text-sm border rounded px-3 py-2 cursor-pointer select-none ${
                  answers[q.distortionId] === s.value
                    ? "bg-gray-900 text-white border-gray-900"
                    : "bg-white text-gray-700"
                }`}
              >
                <input
                  type="radio"
                  name={q.distortionId}
                  value={s.value}
                  className="sr-only"
                  checked={answers[q.distortionId] === s.value}
                  onChange={() =>
                    setAnswers((prev) => ({ ...prev, [q.distortionId]: s.value }))
                  }
                />
                {s.label}
              </label>
            ))}
          </div>
        </div>
      ))}

      {error && <p className="text-red-600 text-sm">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-gray-900 text-white rounded px-3 py-2 disabled:opacity-50"
      >
        {loading ? "Saving..." : "See my baseline"}
      </button>
    </form>
  );
}
