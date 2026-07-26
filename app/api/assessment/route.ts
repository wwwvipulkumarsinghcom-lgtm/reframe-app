import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "You must be logged in." }, { status: 401 });
    }

    // Rate limit: 5 submissions per minute per logged-in user
    const { success } = rateLimit(`assessment:${session.user.id}`, 5, 60_000);
    if (!success) {
      return NextResponse.json(
        { error: "Too many attempts. Please wait a minute and try again." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { responses } = body as { responses: Record<string, number> };

    if (!responses || typeof responses !== "object" || Array.isArray(responses)) {
      return NextResponse.json({ error: "Invalid submission." }, { status: 400 });
    }

    // Never trust the client's keys — check them against the real distortion
    // IDs in the database, and require every single one to be answered.
    const distortions = await prisma.distortion.findMany({ select: { id: true } });
    const validIds = new Set(distortions.map((d) => d.id));
    const submittedIds = Object.keys(responses);

    const hasUnknownField = submittedIds.some((id) => !validIds.has(id));
    const isMissingAny = distortions.some((d) => !(d.id in responses));

    if (hasUnknownField || isMissingAny) {
      return NextResponse.json(
        { error: "Submission doesn't match the expected questions." },
        { status: 400 }
      );
    }

    // Validate every rating is a number from 1-5 before trusting any of it
    for (const score of Object.values(responses)) {
      if (typeof score !== "number" || score < 1 || score > 5) {
        return NextResponse.json({ error: "Invalid rating value." }, { status: 400 });
      }
    }

    // Convert raw 1-5 ratings into 0-100% baseline scores for easier display
    const baselineScores: Record<string, number> = {};
    for (const [distortionId, score] of Object.entries(responses)) {
      baselineScores[distortionId] = Math.round((score / 5) * 100);
    }

    const assessment = await prisma.assessment.create({
      data: {
        userId: session.user.id, // always scoped to the logged-in user, never client-supplied
        responses,
        baselineScores,
      },
    });

    return NextResponse.json({ id: assessment.id, baselineScores }, { status: 201 });
  } catch (err) {
    console.error("Assessment save error:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
