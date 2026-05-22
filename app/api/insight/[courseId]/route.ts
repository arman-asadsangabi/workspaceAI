import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { buildClassFingerprint, summarizeForInsight } from "@/lib/analytics";
import { anthropic, extractJson, MODEL } from "@/lib/anthropic";
import { JSON_SYSTEM, insightUserPrompt } from "@/lib/prompts";

const InsightSchema = z.object({
  observation: z.string().min(1),
  suggestedAction: z.string().min(1),
});

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ courseId: string }> },
) {
  const user = await requireRole("PROFESSOR");
  const { courseId } = await params;
  const course = await db.course.findFirst({
    where: { id: courseId, professorId: user.id },
    select: { id: true },
  });
  if (!course) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const fingerprint = await buildClassFingerprint(courseId);
  const stats = summarizeForInsight(fingerprint);
  const totalEvents = fingerprint.students.reduce(
    (n, s) => n + Object.values(s.kindCounts).reduce((a, b) => a + b, 0),
    0,
  );
  if (totalEvents < 5) {
    return NextResponse.json({
      observation: "Not enough activity yet to identify patterns.",
      suggestedAction:
        "Once a few students have completed a quiz or flashcards, insights appear here.",
    });
  }

  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 512,
    system: JSON_SYSTEM,
    messages: [{ role: "user", content: insightUserPrompt(stats.course, JSON.stringify(stats)) }],
  });
  const text = response.content.map((b) => (b.type === "text" ? b.text : "")).join("\n");
  try {
    const parsed = InsightSchema.parse(JSON.parse(extractJson(text)));
    return NextResponse.json(parsed);
  } catch (err) {
    return NextResponse.json(
      {
        observation: "Insight is temporarily unavailable.",
        suggestedAction: "Try again in a few minutes.",
        debug: (err as Error).message,
      },
      { status: 200 },
    );
  }
}
