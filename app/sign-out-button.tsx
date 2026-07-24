"use client";
import { signOut } from "next-auth/react";

export function SignOutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/" })}
      style={{
        background: "none",
        border: "none",
        color: "var(--text-muted)",
        fontSize: "0.8125rem",
        cursor: "pointer",
        padding: 0,
        textDecoration: "underline",
        alignSelf: "flex-start",
      }}
    >
      Sign out
    </button>
  );
}
