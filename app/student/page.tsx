import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { getStudentProgress } from "@/lib/student-progress";
import { Momentum } from "@/components/momentum";
import { JoinCourseForm } from "./join-course-form";

export default async function StudentDashboard() {
  const user = await requireRole("STUDENT");
  const [enrollments, progress] = await Promise.all([
    db.enrollment.findMany({
      where: { userId: user.id },
      include: { course: { include: { professor: true } } },
      orderBy: { createdAt: "desc" },
    }),
    getStudentProgress(user.id),
  ]);

  return (
    <div className="space-y-10">
      <section>
        <h1 className="text-2xl font-semibold tracking-tight">Welcome back, {user.name}.</h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          A short, regular session beats a long one. Pick up where you left off.
        </p>
        <div className="mt-5">
          <Momentum progress={progress} />
        </div>
      </section>

      <section>
        <h2 className="text-base font-medium">Your courses</h2>
        {enrollments.length === 0 ? (
          <div className="mt-3 rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-8 text-center dark:border-zinc-700 dark:bg-zinc-950">
            <p className="text-sm font-medium">No courses yet.</p>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Get a join code from your professor and enter it below.
            </p>
          </div>
        ) : (
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {enrollments.map(({ course }) => (
              <li key={course.id}>
                <Link
                  href={`/student/courses/${course.id}`}
                  className="block rounded-xl border border-zinc-200 bg-white p-5 transition hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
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
