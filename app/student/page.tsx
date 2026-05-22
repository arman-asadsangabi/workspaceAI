import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { JoinCourseForm } from "./join-course-form";

export default async function StudentDashboard() {
  const user = await requireRole("STUDENT");
  const enrollments = await db.enrollment.findMany({
    where: { userId: user.id },
    include: { course: { include: { professor: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-10">
      <section>
        <h1 className="text-2xl font-semibold tracking-tight">Your courses</h1>
        {enrollments.length === 0 ? (
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            You haven&apos;t joined any courses yet. Use a join code from your professor below.
          </p>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {enrollments.map(({ course }) => (
              <li key={course.id}>
                <Link
                  href={`/student/courses/${course.id}`}
                  className="block rounded-xl border border-zinc-200 bg-white p-5 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <p className="text-base font-medium">{course.title}</p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Taught by {course.professor.name}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h2 className="text-base font-medium">Join a course</h2>
        <JoinCourseForm />
      </section>
    </div>
  );
}
