import type { ArtifactKind } from "@prisma/client";

const ICONS: Record<ArtifactKind, string> = {
  FLASHCARDS: "🃏",
  QUIZ: "✓",
  STUDY_GUIDE: "📖",
  SUMMARY: "≡",
};

const LABELS: Record<ArtifactKind, string> = {
  FLASHCARDS: "flashcard-led",
  QUIZ: "quiz-led",
  STUDY_GUIDE: "guide-led",
  SUMMARY: "summary-led",
};

export function FingerprintBadge({ kind }: { kind: ArtifactKind | null }) {
  if (!kind) {
    return <span className="text-xs text-zinc-500">no activity</span>;
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 text-xs dark:bg-zinc-900">
      <span aria-hidden>{ICONS[kind]}</span>
      <span>{LABELS[kind]}</span>
    </span>
  );
}
