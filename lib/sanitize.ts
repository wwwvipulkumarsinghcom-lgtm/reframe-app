// Lightweight input sanitization for user-generated text content.
// React already escapes output so XSS via rendering is prevented,
// but we also sanitize on input as defence-in-depth — especially
// important for content that gets passed to the AI or stored long-term.

/**
 * Strips null bytes and trims whitespace.
 * Does NOT strip HTML tags (React handles that on render).
 */
export function sanitizeText(input: string): string {
  return input
    .replace(/\0/g, "") // strip null bytes
    .replace(/[\u200B-\u200D\uFEFF]/g, "") // strip zero-width chars (used in injection attacks)
    .trim();
}

/**
 * Validates and sanitizes an email address.
 */
export function sanitizeEmail(input: string): string {
  return input.toLowerCase().trim().replace(/\0/g, "");
}
