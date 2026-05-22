import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { UploadMaterialForm } from "./upload-material-form";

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

  return (
    <div className="space-y-10">
      <header>
        <Link href="/professor" className="text-sm text-zinc-500 hover:underline">
          ← All courses
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">{course.title}</h1>
        <p className="mt-1 font-mono text-xs text-zinc-500">join code: {course.joinCode}</p>
        <div className="mt-3 flex gap-3 text-sm">
          <Link
            href={`/professor/courses/${courseId}/review`}
            className="rounded-md border border-zinc-300 px-3 py-1.5 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
          >
            Review &amp; approve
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
          PDF, DOCX, or PPTX. MVP cap: 15 MB / ~30 pages.
        </p>
        <UploadMaterialForm courseId={courseId} />
      </section>

      <section>
        <h2 className="text-base font-medium">Materials</h2>
        {course.materials.length === 0 ? (
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">None yet.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {course.materials.map((m) => (
              <li
                key={m.id}
                className="flex items-center justify-between rounded-md border border-zinc-200 bg-white px-4 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
              >
                <span>{m.fileName}</span>
                <span
                  className={`text-xs ${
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
            Topics appear here after a material is processed.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {course.topics.map((t) => {
              const approved = t.artifacts.filter((a) => a.approved).length;
              return (
                <li
                  key={t.id}
                  className="rounded-md border border-zinc-200 bg-white px-4 py-3 text-sm dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{t.name}</span>
                    <span className="text-xs text-zinc-500">
                      {approved} / {t.artifacts.length} approved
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
