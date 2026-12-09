import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { callGemini } from "@/lib/gemini";
import { containsCrisisLanguage, CRISIS_MESSAGE } from "@/lib/crisis-detection";
import { sanitizeText } from "@/lib/sanitize";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "You must be logged in." }, { status: 401 });
    }

    const { success } = rateLimit(`journal:${session.user.id}`, 10, 60_000);
    if (!success) {
      return NextResponse.json(
        { error: "Too many attempts. Please wait a minute and try again." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const rawContent = body?.content;
    const { moodRating } = body as { moodRating?: number };

    if (!rawContent || typeof rawContent !== "string" || rawContent.trim().length < 3) {
      return NextResponse.json(
        { error: "Please write a bit more before submitting." },
        { status: 400 }
      );
    }

    // Sanitize before any further processing or storage
    const content = sanitizeText(rawContent);
    if (content.length > 5000) {
      return NextResponse.json(
        { error: "Entry is too long (max 5000 characters)." },
        { status: 400 }
      );
    }
    if (
      moodRating !== undefined &&
      (typeof moodRating !== "number" || moodRating < 1 || moodRating > 10)
    ) {
      return NextResponse.json({ error: "Invalid mood rating." }, { status: 400 });
    }

    // --- SAFETY LAYER ---
    // Runs before any AI call, and is entirely decoupled from the AI
    // pipeline below — it works even if Claude is down, slow, or errors.
    if (containsCrisisLanguage(content)) {
      const entry = await prisma.journalEntry.create({
        data: {
          userId: session.user.id,
          content,
          moodRating: moodRating ?? null,
          aiResponse: CRISIS_MESSAGE,
        },
      });

      await prisma.crisisEvent.create({
        data: {
          userId: session.user.id,
          entryId: entry.id,
          resourceShown: true,
        },
      });

      return NextResponse.json(
        { id: entry.id, aiResponse: CRISIS_MESSAGE, distortions: [], crisis: true },
        { status: 201 }
      );
    }

    // --- NORMAL CBT REFLECTION FLOW ---
    const distortions = await prisma.distortion.findMany();
    const distortionList = distortions
      .map((d) => `- ${d.name}: ${d.description}`)
      .join("\n");

    const systemInstruction = `You are a warm, non-judgmental CBT-informed journaling companion inside an app called UNTANGLE. You are NOT a therapist and must never diagnose anyone or claim certainty about their mental state.

Here are the 10 cognitive distortions you can gently point out, if genuinely present:
${distortionList}

When the user shares a journal entry:
1. If you notice one or two of these patterns clearly present, name them gently and tentatively.
2. Ask ONE open, Socratic question that helps them examine the thought further.
3. Keep your entire reflection under 100 words. Be warm, curious, and human — never clinical or robotic.
4. If you do not see a clear distortion, just respond with warmth and one reflective question.
5. IMPORTANT: Do not use apostrophes or single quotes in your reflection text. Use full words instead (e.g. "do not" instead of "don't", "I am" instead of "I'm").

You must respond with ONLY a valid JSON object in this exact format, with no text before or after it, and no markdown:
{"distortions":[],"reflection":"your response here without any apostrophes"}

The distortions array must only contain names EXACTLY matching the list above, or be empty.`;

    let aiResponse = "";
    let detectedNames: string[] = [];

    try {
      const raw = await callGemini(systemInstruction, content);

      // Gemini sometimes wraps JSON in markdown fences, adds preamble text,
      // or returns truncated output. Try multiple extraction strategies.
      let parsed: { reflection?: string; distortions?: string[] } | null = null;

      // Strategy 1: strip markdown fences and parse directly
      try {
        const cleaned = raw.trim()
          .replace(/^```json\s*/i, "")
          .replace(/^```\s*/i, "")
          .replace(/```\s*$/i, "")
          .trim();
        parsed = JSON.parse(cleaned);
      } catch {
        // Strategy 2: extract the first {...} block from the response
        const jsonMatch = raw.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          try {
            parsed = JSON.parse(jsonMatch[0]);
          } catch {
            // Strategy 3: extract just the reflection text if JSON is malformed
            const reflectionMatch = raw.match(/"reflection"\s*:\s*"((?:[^"\\]|\\.)*)"/);
            if (reflectionMatch) {
              parsed = { reflection: reflectionMatch[1], distortions: [] };
            }
          }
        }
      }

      if (parsed) {
        aiResponse = typeof parsed.reflection === "string" ? parsed.reflection : "";
        detectedNames = Array.isArray(parsed.distortions) ? parsed.distortions : [];
      } else {
        // If all parsing fails, use the raw text as the reflection
        aiResponse = raw.slice(0, 500).trim();
        detectedNames = [];
      }
    } catch (aiErr) {
      // If the AI call itself fails, the entry still saves
      console.error("AI companion error:", aiErr instanceof Error ? aiErr.message : "unknown");
      aiResponse = "Thanks for writing this down. I'm having trouble reflecting on it right now, but your entry is saved.";
      detectedNames = [];
    }

    // Never trust the model's distortion names directly — only accept ones
    // that exactly match real distortions already in our database.
    const nameToId = new Map(distortions.map((d) => [d.name, d.id]));
    const validDetected = detectedNames.filter((n) => nameToId.has(n));

    const entry = await prisma.journalEntry.create({
      data: {
        userId: session.user.id,
        content,
        moodRating: moodRating ?? null,
        aiResponse,
      },
    });

    if (validDetected.length > 0) {
      await prisma.entryDistortion.createMany({
        data: validDetected.map((name) => ({
          entryId: entry.id,
          distortionId: nameToId.get(name)!,
          confidence: 1,
        })),
      });
    }

    return NextResponse.json(
      { id: entry.id, aiResponse, distortions: validDetected, crisis: false },
      { status: 201 }
    );
  } catch (err) {
    console.error("Journal save error:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
