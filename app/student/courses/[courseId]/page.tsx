import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";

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

  return (
    <div className="space-y-6">
      <header>
        <Link href="/student" className="text-sm text-zinc-500 hover:underline">
          ← All courses
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">{course.title}</h1>
      </header>
      {course.topics.length === 0 ? (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Your professor hasn&apos;t published any topics yet. Check back soon.
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {course.topics.map((topic) => (
            <li key={topic.id}>
              <Link
                href={`/student/courses/${courseId}/topics/${topic.id}`}
                className={`block rounded-xl border p-5 hover:shadow-sm ${
                  topic.artifacts.length === 0
                    ? "border-dashed border-zinc-300 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900"
                    : "border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950"
                }`}
              >
                <p className="text-base font-medium">{topic.name}</p>
                <p className="mt-1 text-xs text-zinc-500">
                  {topic.artifacts.length === 0
                    ? "Awaiting professor review"
                    : `${topic.artifacts.length} study tools ready`}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
