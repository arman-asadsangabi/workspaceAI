import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { ReviewQueue } from "./review-queue";

export default async function ReviewPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;
  const user = await requireRole("PROFESSOR");
  const course = await db.course.findFirst({
    where: { id: courseId, professorId: user.id },
    include: {
      topics: {
        orderBy: { orderIndex: "asc" },
        include: { artifacts: { orderBy: { kind: "asc" } } },
      },
    },
  });
  if (!course) notFound();

  return (
    <div className="space-y-6">
      <header>
        <Link
          href={`/professor/courses/${courseId}`}
          className="text-sm text-zinc-500 hover:underline"
        >
          ← Course
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Review &amp; approve</h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Students only see study tools you&apos;ve approved. Skim, approve, or regenerate.
        </p>
      </header>
      {course.topics.length === 0 ? (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Upload material first; topics will land here once processing finishes.
        </p>
      ) : (
        <ReviewQueue
          topics={course.topics.map((t) => ({
            id: t.id,
            name: t.name,
            artifacts: t.artifacts.map((a) => ({
              id: a.id,
              kind: a.kind,
              content: a.content,
              approved: a.approved,
            })),
          }))}
        />
      )}
    </div>
  );
}
