import { ArtifactKind, type LearningEvent } from "@prisma/client";
import { db } from "./db";

const ALL_KINDS: ArtifactKind[] = ["FLASHCARDS", "QUIZ", "STUDY_GUIDE", "SUMMARY"];

export type MasteryBucket = "red" | "amber" | "green" | "none";

// Plan §7: mastery = correct / total. Folds in flashcard self-ratings the same way.
function bucket(mastery: number | null): MasteryBucket {
  if (mastery === null) return "none";
  if (mastery >= 0.7) return "green";
  if (mastery >= 0.4) return "amber";
  return "red";
}

function masteryFromEvents(events: LearningEvent[]): number | null {
  let correct = 0;
  let total = 0;
  for (const e of events) {
    const p = e.payload as Record<string, unknown>;
    if (e.type === "QUIZ_ANSWERED" && typeof p.correct === "boolean") {
      total++;
      if (p.correct) correct++;
    } else if (e.type === "FLASHCARD_RATED" && typeof p.knew === "boolean") {
      total++;
      if (p.knew) correct++;
    }
  }
  return total === 0 ? null : correct / total;
}

export type StudentFingerprint = {
  userId: string;
  name: string;
  kindCounts: Record<ArtifactKind, number>;
  dominantKind: ArtifactKind | null;
  perTopic: Array<{
    topicId: string;
    topicName: string;
    mastery: number | null;
    bucketColor: MasteryBucket;
  }>;
};

export async function buildClassFingerprint(courseId: string) {
  const course = await db.course.findUniqueOrThrow({
    where: { id: courseId },
    include: {
      topics: { orderBy: { orderIndex: "asc" } },
      enrollments: { include: { user: true } },
    },
  });

  const allEvents = await db.learningEvent.findMany({
    where: { topic: { courseId } },
    include: { artifact: { select: { kind: true } } },
  });

  const students: StudentFingerprint[] = course.enrollments.map(({ user }) => {
    const mine = allEvents.filter((e) => e.userId === user.id);
    const kindCounts = ALL_KINDS.reduce(
      (acc, k) => ({ ...acc, [k]: 0 }),
      {} as Record<ArtifactKind, number>,
    );
    for (const e of mine) kindCounts[e.artifact.kind]++;
    const dominantKind =
      mine.length === 0
        ? null
        : ALL_KINDS.reduce((best, k) => (kindCounts[k] > kindCounts[best] ? k : best), ALL_KINDS[0]);

    const perTopic = course.topics.map((t) => {
      const mastery = masteryFromEvents(mine.filter((e) => e.topicId === t.id));
      return {
        topicId: t.id,
        topicName: t.name,
        mastery,
        bucketColor: bucket(mastery),
      };
    });

    return { userId: user.id, name: user.name, kindCounts, dominantKind, perTopic };
  });

  return { course, students };
}

// Compact stats blob for the second-pass Claude insight (plan §7b).
// We send digested numbers, not raw events.
export function summarizeForInsight(input: Awaited<ReturnType<typeof buildClassFingerprint>>) {
  const { course, students } = input;
  const topicSummaries = course.topics.map((t) => {
    const masteries = students
      .map((s) => s.perTopic.find((p) => p.topicId === t.id)?.mastery ?? null)
      .filter((m): m is number => m !== null);
    const avg =
      masteries.length === 0
        ? null
        : Math.round((masteries.reduce((a, b) => a + b, 0) / masteries.length) * 100) / 100;
    const lowCount = masteries.filter((m) => m < 0.5).length;
    return {
      topic: t.name,
      avgMastery: avg,
      studentsWithData: masteries.length,
      studentsBelow50: lowCount,
    };
  });
  const kindMix = students.reduce(
    (acc, s) => {
      for (const k of Object.keys(s.kindCounts) as ArtifactKind[]) acc[k] += s.kindCounts[k];
      return acc;
    },
    { FLASHCARDS: 0, QUIZ: 0, STUDY_GUIDE: 0, SUMMARY: 0 } as Record<ArtifactKind, number>,
  );
  return {
    course: course.title,
    studentCount: students.length,
    topics: topicSummaries,
    kindMix,
  };
}
