import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import bcrypt from "bcryptjs";

export const dynamic = "force-dynamic";

// DELETE /api/account
// Permanently deletes the logged-in user and all their data.
// Requires password confirmation so accidental or unauthorized deletion
// is not possible even with an active session.
export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "You must be logged in." }, { status: 401 });
    }

    // Rate limit: 3 attempts per hour per user (prevents brute-forcing password)
    const { success } = rateLimit(`delete-account:${session.user.id}`, 3, 60 * 60 * 1000);
    if (!success) {
      return NextResponse.json(
        { error: "Too many attempts. Please wait an hour and try again." },
        { status: 429 }
      );
    }

    const { password } = await req.json();

    if (!password || typeof password !== "string") {
      return NextResponse.json(
        { error: "Password confirmation is required." },
        { status: 400 }
      );
    }

    // Fetch the user's password hash to verify before deleting anything
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { passwordHash: true },
    });

    if (!user || !user.passwordHash) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }

    // Verify password before deleting — never delete without confirmation
    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json(
        { error: "Incorrect password. Account not deleted." },
        { status: 403 }
      );
    }

    // Delete the user — Prisma cascades handle all related data:
    // assessments, journal_entries, entry_distortions, crisis_events,
    // accounts, sessions — everything gets wiped cleanly.
    await prisma.user.delete({ where: { id: session.user.id } });

    // Log deletion for audit purposes (no personal data, just the event)
    console.log(`Account deleted: user ${session.user.id} at ${new Date().toISOString()}`);

    return NextResponse.json({ deleted: true }, { status: 200 });
  } catch (err) {
    console.error("Account deletion error:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
