import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AssessmentResultsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/login");
  }

  // Always scoped to the logged-in user — never trust a client-supplied ID here
  const latest = await prisma.assessment.findFirst({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  if (!latest) {
    redirect("/assessment");
  }

  const distortions = await prisma.distortion.findMany();
  const distortionNameById = new Map(distortions.map((d) => [d.id, d.name]));

  const baselineScores = latest!.baselineScores as Record<string, number>;

  const results = Object.entries(baselineScores)
    .map(([distortionId, score]) => ({
      name: distortionNameById.get(distortionId) ?? "Unknown",
      score,
    }))
    .sort((a, b) => b.score - a.score);

  return (
    <main className="max-w-2xl mx-auto py-16 px-6">
      <h1 className="text-2xl font-medium mb-2">Your baseline snapshot</h1>
      <p className="text-gray-600 mb-8">
        These are patterns you noticed in yourself today — not a diagnosis,
        and nothing fixed. They&apos;ll shift as you journal over time.
      </p>

      <div className="space-y-4">
        {results.map((r) => (
          <div key={r.name}>
            <div className="flex justify-between text-sm mb-1">
              <span className="font-medium">{r.name}</span>
              <span className="text-gray-500">{r.score}%</span>
            </div>
            <div className="w-full bg-gray-100 rounded h-2">
              <div
                className="bg-gray-900 h-2 rounded"
                style={{ width: `${r.score}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 flex gap-4">
        <a href="/" className="underline text-sm">
          Back to home
        </a>
        <a href="/assessment" className="underline text-sm">
          Retake the check-in
        </a>
      </div>
    </main>
  );
}
