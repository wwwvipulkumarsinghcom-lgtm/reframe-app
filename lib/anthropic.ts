// Calls the Anthropic Claude API via the official SDK. Server-side only —
// never import this from a client component, since ANTHROPIC_API_KEY must
// never be exposed to the browser.

import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// Haiku is intentionally chosen here over Sonnet/Opus — this task (spotting
// a cognitive distortion pattern and asking one follow-up question) doesn't
// need frontier-level reasoning, and Haiku is meaningfully cheaper per
// journal entry, which matters for a project run on personal API credits.
const MODEL = "claude-haiku-4-5-20251001";

export async function callClaude(
  systemPrompt: string,
  userMessage: string
): Promise<string> {
  const message = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 500,
    system: systemPrompt,
    messages: [{ role: "user", content: userMessage }],
  });

  const textBlock = message.content.find((block) => block.type === "text");

  if (!textBlock || textBlock.type !== "text") {
    throw new Error("Claude returned no text content.");
  }

  return textBlock.text;
}
