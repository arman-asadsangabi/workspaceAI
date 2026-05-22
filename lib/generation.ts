import { ArtifactKind } from "@prisma/client";
import { z } from "zod";
import { anthropic, extractJson, MODEL } from "./anthropic";
import { db } from "./db";
import {
  JSON_SYSTEM,
  flashcardsUserPrompt,
  quizUserPrompt,
  studyGuideUserPrompt,
  summaryUserPrompt,
  topicSplitUserPrompt,
} from "./prompts";
import {
  FlashcardsSchema,
  QuizSchema,
  StudyGuideSchema,
  SummarySchema,
  TopicSplitSchema,
} from "./schemas";

async function callJson<T>(userPrompt: string, schema: z.ZodType<T>): Promise<T> {
  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 4096,
    system: JSON_SYSTEM,
    messages: [{ role: "user", content: userPrompt }],
  });
  const text = response.content
    .map((b) => (b.type === "text" ? b.text : ""))
    .join("\n");
  const json = extractJson(text);
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch (e) {
    throw new Error(
      `Model returned invalid JSON: ${(e as Error).message}\n${json.slice(0, 400)}`,
    );
  }
  return schema.parse(parsed);
}

export async function splitIntoTopics(rawText: string) {
  return callJson(topicSplitUserPrompt(rawText), TopicSplitSchema);
}

const KIND_GENERATORS: Record<
  ArtifactKind,
  (topicName: string, sourceText: string) => Promise<unknown>
> = {
  FLASHCARDS: (n, s) => callJson(flashcardsUserPrompt(n, s), FlashcardsSchema),
  QUIZ: (n, s) => callJson(quizUserPrompt(n, s), QuizSchema),
  STUDY_GUIDE: (n, s) => callJson(studyGuideUserPrompt(n, s), StudyGuideSchema),
  SUMMARY: (n, s) => callJson(summaryUserPrompt(n, s), SummarySchema),
};

export async function generateArtifactsForTopic(topicId: string) {
  const topic = await db.topic.findUniqueOrThrow({ where: { id: topicId } });
  const kinds = Object.keys(KIND_GENERATORS) as ArtifactKind[];

  const results = await Promise.allSettled(
    kinds.map(async (kind) => {
      const content = await KIND_GENERATORS[kind](topic.name, topic.sourceText);
      return db.studyArtifact.create({
        data: { topicId, kind, content: content as object },
      });
    }),
  );

  const failures = results.filter((r) => r.status === "rejected");
  if (failures.length === kinds.length) {
    throw new Error(`All artifact generations failed for topic ${topicId}`);
  }
  return results;
}

export async function regenerateArtifact(artifactId: string) {
  const artifact = await db.studyArtifact.findUniqueOrThrow({
    where: { id: artifactId },
    include: { topic: true },
  });
  const content = await KIND_GENERATORS[artifact.kind](
    artifact.topic.name,
    artifact.topic.sourceText,
  );
  return db.studyArtifact.update({
    where: { id: artifactId },
    data: { content: content as object, approved: false },
  });
}
