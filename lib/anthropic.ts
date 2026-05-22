import Anthropic from "@anthropic-ai/sdk";

export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

export const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6";

// Strip ```json ... ``` fences and any leading prose before the first { or [.
export function extractJson(text: string): string {
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenceMatch) return fenceMatch[1].trim();
  const firstBrace = text.search(/[\[{]/);
  return firstBrace >= 0 ? text.slice(firstBrace).trim() : text.trim();
}
