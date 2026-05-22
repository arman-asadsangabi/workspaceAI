import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { UploadMaterialForm } from "./upload-material-form";
import { JoinCodePill } from "./join-code-pill";

export default async function ProfessorCoursePage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;
  const user = await requireRole("PROFESSOR");
  const course = await db.course.findFirst({
    where: { id: courseId, professorId: user.id },
    include: {
      materials: { orderBy: { createdAt: "desc" } },
      topics: {
        orderBy: { orderIndex: "asc" },
        include: { artifacts: { select: { id: true, kind: true, approved: true } } },
      },
    },
  });
  if (!course) notFound();

  const totalArtifacts = course.topics.reduce((n, t) => n + t.artifacts.length, 0);
  const approvedArtifacts = course.topics.reduce(
    (n, t) => n + t.artifacts.filter((a) => a.approved).length,
    0,
  );
  const allApproved = totalArtifacts > 0 && approvedArtifacts === totalArtifacts;

  return (
    <div className="space-y-10">
      <header>
        <Link href="/professor" className="text-sm text-zinc-500 hover:underline">
          ← All courses
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">{course.title}</h1>
        <JoinCodePill code={course.joinCode} />
        <div className="mt-4 flex flex-wrap gap-3 text-sm">
          <Link
            href={`/professor/courses/${courseId}/review`}
            className="rounded-md border border-zinc-300 px-3 py-1.5 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
          >
            Review &amp; approve
            {totalArtifacts > 0 && (
              <span
                className={`ml-2 rounded-full px-2 py-0.5 text-xs ${
                  allApproved
                    ? "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300"
                    : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                }`}
              >
                {approvedArtifacts} / {totalArtifacts}
              </span>
            )}
          </Link>
          <Link
            href={`/professor/courses/${courseId}/analytics`}
            className="rounded-md border border-zinc-300 px-3 py-1.5 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
          >
            Class analytics
          </Link>
        </div>
      </header>

      <section>
        <h2 className="text-base font-medium">Upload material</h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          PDF, DOCX, or PPTX. MVP cap: 15 MB / ~30 pages. Processing takes 30–90 seconds.
        </p>
        <UploadMaterialForm courseId={courseId} />
      </section>

      <section>
        <h2 className="text-base font-medium">Materials</h2>
        {course.materials.length === 0 ? (
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Nothing uploaded yet.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {course.materials.map((m) => (
              <li
                key={m.id}
                className="flex items-center justify-between rounded-md border border-zinc-200 bg-white px-4 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
              >
                <span className="truncate">{m.fileName}</span>
                <span
                  className={`shrink-0 text-xs ${
                    m.status === "READY"
                      ? "text-green-600"
                      : m.status === "FAILED"
                        ? "text-red-600"
                        : "text-amber-600"
                  }`}
                >
                  {m.status.toLowerCase()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-base font-medium">Topics</h2>
        {course.topics.length === 0 ? (
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Topics appear here once a material finishes processing.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {course.topics.map((t) => {
              const approved = t.artifacts.filter((a) => a.approved).length;
              const total = t.artifacts.length;
              return (
                <li
                  key={t.id}
                  className="rounded-md border border-zinc-200 bg-white px-4 py-3 text-sm dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{t.name}</span>
                    <span
                      className={`text-xs ${
                        approved === total && total > 0
                          ? "text-green-600"
                          : "text-zinc-500"
                      }`}
                    >
                      {approved} / {total} approved
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
