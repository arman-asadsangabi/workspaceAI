import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { rankKindsForStudent } from "@/lib/adaptation";
import { TopicTabs } from "./topic-tabs";

export default async function StudentTopicPage({
  params,
}: {
  params: Promise<{ courseId: string; topicId: string }>;
}) {
  const { courseId, topicId } = await params;
  const user = await requireRole("STUDENT");
  const enrollment = await db.enrollment.findUnique({
    where: { userId_courseId: { userId: user.id, courseId } },
  });
  if (!enrollment) notFound();

  const topic = await db.topic.findFirst({
    where: { id: topicId, courseId },
    include: { artifacts: { where: { approved: true } } },
  });
  if (!topic) notFound();

  const ranked = await rankKindsForStudent(user.id, courseId);
  const orderedArtifacts = ranked
    .map((kind) => topic.artifacts.find((a) => a.kind === kind))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  return (
    <div className="space-y-6">
      <header>
        <Link
          href={`/student/courses/${courseId}`}
          className="text-sm text-zinc-500 hover:underline"
        >
          ← Course
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">{topic.name}</h1>
      </header>
      {orderedArtifacts.length === 0 ? (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          No approved study tools yet for this topic.
        </p>
      ) : (
        <TopicTabs
          artifacts={orderedArtifacts.map((a) => ({
            id: a.id,
            kind: a.kind,
            content: a.content,
          }))}
        />
      )}
    </div>
  );
}
