import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { CreateCourseForm } from "./create-course-form";

export default async function ProfessorDashboard() {
  const user = await requireRole("PROFESSOR");
  const courses = await db.course.findMany({
    where: { professorId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { enrollments: true, topics: true } },
    },
  });

  return (
    <div className="space-y-10">
      <section>
        <h1 className="text-2xl font-semibold tracking-tight">Your courses</h1>
        {courses.length === 0 ? (
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            No courses yet. Create one below to start uploading material.
          </p>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {courses.map((course) => (
              <li key={course.id}>
                <Link
                  href={`/professor/courses/${course.id}`}
                  className="block rounded-xl border border-zinc-200 bg-white p-5 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <p className="text-base font-medium">{course.title}</p>
                  <p className="mt-1 text-xs text-zinc-500">
                    {course._count.enrollments} students · {course._count.topics} topics
                  </p>
                  <p className="mt-2 font-mono text-xs text-zinc-500">
                    join: {course.joinCode}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h2 className="text-base font-medium">New course</h2>
        <CreateCourseForm />
      </section>
    </div>
  );
}
