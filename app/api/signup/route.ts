import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { sanitizeEmail, sanitizeText } from "@/lib/sanitize";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    // Rate limit: 5 signup attempts per minute per IP
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
    const { success } = rateLimit(`signup:${ip}`, 5, 60_000);
    if (!success) {
      return NextResponse.json(
        { error: "Too many attempts. Please wait a minute and try again." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const email = sanitizeEmail(body?.email ?? "");
    const password = body?.password ?? "";
    const name = typeof body?.name === "string" ? sanitizeText(body.name).slice(0, 100) : null;

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "A valid email is required." }, { status: 400 });
    }
    if (!password || typeof password !== "string" || password.length < 11) {
      return NextResponse.json(
        { error: "Password must be at least 11 characters." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name: name && name.trim() ? name.trim() : null,
      },
    });

    // Only return safe fields — never the password hash
    return NextResponse.json({ id: user.id, email: user.email }, { status: 201 });
  } catch (err) {
    // Generic message to the client; real error only in server logs
    console.error("Signup error:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
