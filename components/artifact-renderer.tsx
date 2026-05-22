"use client";
import { ArtifactKind } from "@prisma/client";
import { FlashcardsView } from "./flashcards";
import { QuizView } from "./quiz";
import { StudyGuideView } from "./study-guide";
import { SummaryView } from "./summary";
import {
  FlashcardsSchema,
  QuizSchema,
  StudyGuideSchema,
  SummarySchema,
} from "@/lib/schemas";

// Parses raw JSON content with the matching Zod schema, then dispatches
// to the right renderer. If the schema is wrong (model drift, bad regen),
// we surface a friendly error instead of crashing the page.
export function ArtifactRenderer({
  artifactId,
  kind,
  content,
}: {
  artifactId: string;
  kind: ArtifactKind;
  content: unknown;
}) {
  const parsed = parseContent(kind, content);
  if (!parsed.ok) {
    return (
      <div className="mx-auto max-w-xl rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
        This study tool failed to load. Ask your professor to regenerate it.
        <pre className="mt-2 text-xs opacity-70">{parsed.error}</pre>
      </div>
    );
  }
  switch (parsed.kind) {
    case "FLASHCARDS":
      return <FlashcardsView artifactId={artifactId} content={parsed.data} />;
    case "QUIZ":
      return <QuizView artifactId={artifactId} content={parsed.data} />;
    case "STUDY_GUIDE":
      return <StudyGuideView artifactId={artifactId} content={parsed.data} />;
    case "SUMMARY":
      return <SummaryView artifactId={artifactId} content={parsed.data} />;
  }
}

type Parsed =
  | { ok: true; kind: "FLASHCARDS"; data: ReturnType<typeof FlashcardsSchema.parse> }
  | { ok: true; kind: "QUIZ"; data: ReturnType<typeof QuizSchema.parse> }
  | { ok: true; kind: "STUDY_GUIDE"; data: ReturnType<typeof StudyGuideSchema.parse> }
  | { ok: true; kind: "SUMMARY"; data: ReturnType<typeof SummarySchema.parse> }
  | { ok: false; error: string };

function parseContent(kind: ArtifactKind, content: unknown): Parsed {
  try {
    switch (kind) {
      case "FLASHCARDS":
        return { ok: true, kind, data: FlashcardsSchema.parse(content) };
      case "QUIZ":
        return { ok: true, kind, data: QuizSchema.parse(content) };
      case "STUDY_GUIDE":
        return { ok: true, kind, data: StudyGuideSchema.parse(content) };
      case "SUMMARY":
        return { ok: true, kind, data: SummarySchema.parse(content) };
    }
  } catch (err) {
    return { ok: false, error: (err as Error).message };
  }
}
