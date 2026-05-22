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
        <h1 className="text-2xl font-semibold tracking-tight">Welcome, {user.name}.</h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Upload your material once. workspaceAI turns it into flashcards, quizzes, study
          guides, and summaries — then quietly shows you where the class is stuck.
        </p>
      </section>

      <section>
        <h2 className="text-base font-medium">Your courses</h2>
        {courses.length === 0 ? (
          <Onboarding />
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {courses.map((course) => (
              <li key={course.id}>
                <Link
                  href={`/professor/courses/${course.id}`}
                  className="block rounded-xl border border-zinc-200 bg-white p-5 transition hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <p className="text-base font-medium">{course.title}</p>
                  <p className="mt-1 text-xs text-zinc-500">
                    {course._count.enrollments}{" "}
                    {course._count.enrollments === 1 ? "student" : "students"} ·{" "}
                    {course._count.topics}{" "}
                    {course._count.topics === 1 ? "topic" : "topics"}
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

function Onboarding() {
  const steps = [
    {
      n: 1,
      title: "Create a course",
      body: "Give it a name. You'll get a join code to share with your class.",
    },
    {
      n: 2,
      title: "Upload material",
      body: "PDF, DOCX, or PPTX. Claude splits it into topics and generates four study tools per topic.",
    },
    {
      n: 3,
      title: "Approve before students see it",
      body: "Skim each generated artifact. Approve or regenerate. Only approved tools reach students.",
    },
  ];
  return (
    <ol className="mt-4 grid gap-3 sm:grid-cols-3">
      {steps.map((s) => (
        <li
          key={s.n}
          className="rounded-2xl border border-dashed border-zinc-300 bg-white p-5 dark:border-zinc-700 dark:bg-zinc-950"
        >
          <p className="text-xs uppercase tracking-wide text-zinc-500">Step {s.n}</p>
          <p className="mt-1 text-sm font-medium">{s.title}</p>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{s.body}</p>
        </li>
      ))}
    </ol>
  );
}
