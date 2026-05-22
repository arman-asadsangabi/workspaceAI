import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { getStudentTopicMastery, type TopicMastery } from "@/lib/student-progress";

const BUCKET_LABEL: Record<TopicMastery["bucket"], string> = {
  green: "Solid",
  amber: "Getting there",
  red: "Needs another pass",
  none: "Not started",
};
const BUCKET_CLASS: Record<TopicMastery["bucket"], string> = {
  green: "bg-green-500",
  amber: "bg-amber-500",
  red: "bg-red-500",
  none: "bg-zinc-300 dark:bg-zinc-700",
};

export default async function StudentCoursePage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;
  const user = await requireRole("STUDENT");
  const enrollment = await db.enrollment.findUnique({
    where: { userId_courseId: { userId: user.id, courseId } },
    include: {
      course: {
        include: {
          topics: {
            orderBy: { orderIndex: "asc" },
            include: { artifacts: { where: { approved: true }, select: { id: true } } },
          },
        },
      },
    },
  });
  if (!enrollment) notFound();
  const { course } = enrollment;
  const mastery = await getStudentTopicMastery(user.id, courseId);

  return (
    <div className="space-y-6">
      <header>
        <Link href="/student" className="text-sm text-zinc-500 hover:underline">
          ← All courses
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">{course.title}</h1>
      </header>
      {course.topics.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-10 text-center dark:border-zinc-700 dark:bg-zinc-950">
          <p className="text-sm font-medium">Nothing to study yet.</p>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Your professor hasn&apos;t published any topics. Check back soon.
          </p>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {course.topics.map((topic) => {
            const m = mastery.get(topic.id);
            const ready = topic.artifacts.length > 0;
            return (
              <li key={topic.id}>
                <Link
                  href={`/student/courses/${courseId}/topics/${topic.id}`}
                  className={`block rounded-xl border p-5 transition hover:shadow-sm ${
                    ready
                      ? "border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950"
                      : "border-dashed border-zinc-300 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900"
                  }`}
                >
                  <p className="text-base font-medium">{topic.name}</p>
                  <p className="mt-1 text-xs text-zinc-500">
                    {ready
                      ? `${topic.artifacts.length} study tools ready`
                      : "Awaiting professor review"}
                  </p>
                  {ready && (
                    <div className="mt-3 flex items-center gap-2">
                      <span
                        className={`h-2 w-2 rounded-full ${BUCKET_CLASS[m?.bucket ?? "none"]}`}
                        aria-hidden
                      />
                      <span className="text-xs text-zinc-600 dark:text-zinc-400">
                        {BUCKET_LABEL[m?.bucket ?? "none"]}
                        {m?.mastery !== null && m?.mastery !== undefined && (
                          <> · {Math.round(m.mastery * 100)}%</>
                        )}
                      </span>
                    </div>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
