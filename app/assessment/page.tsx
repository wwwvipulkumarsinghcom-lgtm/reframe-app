import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AssessmentForm } from "./assessment-form";

// One statement per distortion, matched by name to the seeded reference data.
const STATEMENTS: Record<string, string> = {
  "All-or-nothing thinking":
    "I tend to see situations in all-or-nothing terms, with no middle ground.",
  "Overgeneralization":
    "When one thing goes wrong, I expect it to keep happening.",
  "Mental filtering":
    "I tend to dwell on one negative detail and ignore everything positive.",
  "Discounting the positive":
    "When something good happens, I find a reason it doesn't really count.",
  "Jumping to conclusions":
    "I often assume I know what others are thinking, without real evidence.",
  "Magnification / minimization":
    "I tend to blow small mistakes out of proportion, or shrink my own achievements.",
  "Emotional reasoning":
    "If I feel like something is true, I assume it must actually be true.",
  '"Should" statements':
    "I often criticize myself or others with strict 'should' or 'must' rules.",
  "Labeling":
    "When I make a mistake, I tend to label myself rather than describe what happened.",
  "Personalization":
    "I tend to blame myself for things that weren't fully within my control.",
};

export const dynamic = "force-dynamic";

export default async function AssessmentPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const distortions = await prisma.distortion.findMany({
    orderBy: { name: "asc" },
  });

  const questions = distortions.map((d) => ({
    distortionId: d.id,
    distortionName: d.name,
    statement:
      STATEMENTS[d.name] ?? `I notice patterns of ${d.name.toLowerCase()} in my thinking.`,
  }));

  return (
    <main className="max-w-2xl mx-auto py-16 px-6">
      <h1 className="text-2xl font-medium mb-2">Baseline check-in</h1>
      <p className="text-gray-600 mb-8">
        Rate how true each statement feels for you lately. There are no
        right or wrong answers — this just gives us a starting point to
        notice patterns over time. This isn&apos;t a diagnosis of anything.
      </p>
      <AssessmentForm questions={questions} />
    </main>
  );
}
