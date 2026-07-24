// A conservative, keyword-based first-pass safety net. This is NOT a
// clinical or diagnostic tool — it's a wide net that runs BEFORE any AI
// call, so it works even if the AI pipeline fails or is skipped entirely.
// False positives (flagging something that wasn't actually a crisis) are
// an acceptable cost here; false negatives are not.

const CRISIS_PATTERNS: RegExp[] = [
  /\bkill (myself|me)\b/i,
  /\bsuicid(e|al)\b/i,
  /\bend(ing)? my life\b/i,
  /\bwant(ed|ing)? to die\b/i,
  /\bhurt(ing)? myself\b/i,
  /\bself(-| )harm(ing)?\b/i,
  /\bno reason to live\b/i,
  /\bdon'?t want to (be alive|live anymore|exist)\b/i,
  /\bbetter off (dead|without me)\b/i,
  /\bcan'?t (go on|do this anymore)\b/i,
];

export function containsCrisisLanguage(text: string): boolean {
  return CRISIS_PATTERNS.some((pattern) => pattern.test(text));
}

export const CRISIS_MESSAGE = `I want to pause here rather than analyze this entry the usual way — what you've written sounds like you might be going through something really painful right now.

If you're in immediate danger, please contact emergency services right away.

If you're having thoughts of suicide or self-harm, you don't have to go through this alone:
• Tele-MANAS (Government of India, 24/7) — 1-800-891-4416 or 14416
• Vandrevala Foundation (24/7) — 1860-266-2345 or 1800-233-3330
• AASRA (24/7) — +91 9820466726
• Outside India — findahelpline.com has a directory of crisis lines by country

Reaching out to one of these is a strong, reasonable next step.`;
