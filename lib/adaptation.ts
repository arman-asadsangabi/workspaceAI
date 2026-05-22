import { ArtifactKind } from "@prisma/client";
import { db } from "./db";

// "Different for everyone" — order the four study tools by what this student
// has used most for THIS course. Plain GROUP BY, no ML.
const ALL_KINDS: ArtifactKind[] = ["FLASHCARDS", "QUIZ", "STUDY_GUIDE", "SUMMARY"];

export async function rankKindsForStudent(
  userId: string,
  courseId: string,
): Promise<ArtifactKind[]> {
  const rows = await db.learningEvent.findMany({
    where: { userId, topic: { courseId } },
    select: { artifact: { select: { kind: true } } },
  });
  const counts = new Map<ArtifactKind, number>();
  for (const r of rows) counts.set(r.artifact.kind, (counts.get(r.artifact.kind) ?? 0) + 1);
  return [...ALL_KINDS].sort((a, b) => (counts.get(b) ?? 0) - (counts.get(a) ?? 0));
}
