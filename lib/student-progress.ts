import type { LearningEvent } from "@prisma/client";
import { db } from "./db";

// Per-student self-view of progress. Drives the momentum widget and the
// per-topic mastery indicators on the student course page.
// Calm framing only — counts and streaks, never red-flag scoreboards.

export type StudentProgress = {
  reviewsToday: number;
  reviewsAllTime: number;
  streakDays: number;
};

// One row per topic; mastery is null when there's no rated/answered events yet.
export type TopicMastery = {
  topicId: string;
  mastery: number | null;
  bucket: "red" | "amber" | "green" | "none";
};

function isReviewEvent(t: LearningEvent["type"]) {
  return (
    t === "FLASHCARD_RATED" ||
    t === "QUIZ_ANSWERED" ||
    t === "GUIDE_VIEWED" ||
    t === "SUMMARY_VIEWED"
  );
}

function bucketFor(mastery: number | null): TopicMastery["bucket"] {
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

function ymdLocal(d: Date) {
  // Use local midnight buckets — server-time is good enough for an MVP streak.
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function streakDays(eventDates: Date[]): number {
  if (eventDates.length === 0) return 0;
  const days = new Set(eventDates.map(ymdLocal));
  let count = 0;
  const cursor = new Date();
  // Allow the streak to start "today" OR "yesterday" — gives the student grace
  // if it's early in the morning and they haven't logged today yet.
  if (!days.has(ymdLocal(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!days.has(ymdLocal(cursor))) return 0;
  }
  while (days.has(ymdLocal(cursor))) {
    count++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

export async function getStudentProgress(userId: string): Promise<StudentProgress> {
  const events = await db.learningEvent.findMany({
    where: { userId },
    select: { type: true, createdAt: true },
  });
  const reviews = events.filter((e) => isReviewEvent(e.type));
  const today = ymdLocal(new Date());
  const reviewsToday = reviews.filter((e) => ymdLocal(e.createdAt) === today).length;
  return {
    reviewsToday,
    reviewsAllTime: reviews.length,
    streakDays: streakDays(reviews.map((e) => e.createdAt)),
  };
}

export async function getStudentTopicMastery(
  userId: string,
  courseId: string,
): Promise<Map<string, TopicMastery>> {
  const events = await db.learningEvent.findMany({
    where: { userId, topic: { courseId } },
  });
  const byTopic = new Map<string, LearningEvent[]>();
  for (const e of events) {
    const list = byTopic.get(e.topicId) ?? [];
    list.push(e);
    byTopic.set(e.topicId, list);
  }
  const result = new Map<string, TopicMastery>();
  for (const [topicId, list] of byTopic.entries()) {
    const m = masteryFromEvents(list);
    result.set(topicId, { topicId, mastery: m, bucket: bucketFor(m) });
  }
  return result;
}
