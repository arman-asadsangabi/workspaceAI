import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { buildClassFingerprint } from "@/lib/analytics";
import { MasteryBar } from "@/components/mastery-bar";
import { FingerprintBadge } from "@/components/fingerprint";
import { InsightBanner } from "./insight-banner";

export default async function AnalyticsPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;
  const user = await requireRole("PROFESSOR");
  const owned = await db.course.findFirst({
    where: { id: courseId, professorId: user.id },
    select: { id: true },
  });
  if (!owned) notFound();

  const { course, students } = await buildClassFingerprint(courseId);

  return (
    <div className="space-y-8">
      <header>
        <Link
          href={`/professor/courses/${courseId}`}
          className="text-sm text-zinc-500 hover:underline"
        >
          ← Course
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          {course.title} · class analytics
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          {students.length} enrolled · {course.topics.length} topics
        </p>
      </header>

      <InsightBanner courseId={courseId} />

      {students.length === 0 ? (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          No students enrolled yet. Share the join code with your class.
        </p>
      ) : (
        <section className="overflow-x-auto rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-200 text-left dark:border-zinc-800">
                <th className="px-4 py-3 font-medium">Student</th>
                <th className="px-4 py-3 font-medium">Fingerprint</th>
                <th className="px-4 py-3 font-medium">Mastery by topic</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr
                  key={s.userId}
                  className="border-b border-zinc-100 last:border-0 dark:border-zinc-900"
                >
                  <td className="px-4 py-3 font-medium">{s.name}</td>
                  <td className="px-4 py-3">
                    <FingerprintBadge kind={s.dominantKind} />
                  </td>
                  <td className="px-4 py-3">
                    <MasteryBar cells={s.perTopic} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
