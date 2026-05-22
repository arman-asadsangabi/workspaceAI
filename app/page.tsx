import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

export default async function Home() {
  const user = await getCurrentUser().catch(() => null);
  if (user?.role === "PROFESSOR") redirect("/professor");
  if (user?.role === "STUDENT") redirect("/student");

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-20">
      <div className="max-w-2xl text-center">
        <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">
          Adaptive learning
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-5xl">
          One input, many learners.
        </h1>
        <p className="mt-5 text-lg leading-8 text-zinc-600 dark:text-zinc-400">
          Professors upload their materials once, and Claude turns them into a personalized
          study app for every student — while quietly showing the professor exactly where the
          class is stuck.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/signup"
            className="rounded-full bg-zinc-900 px-6 py-3 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
          >
            Get started
          </Link>
          <Link
            href="/login"
            className="rounded-full border border-zinc-300 px-6 py-3 text-sm font-medium text-zinc-900 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-50 dark:hover:bg-zinc-900"
          >
            Sign in
          </Link>
        </div>
      </div>

      <section className="mt-20 grid w-full max-w-4xl gap-4 sm:grid-cols-2">
        <FeatureCard
          eyebrow="For professors"
          title="Upload once, see everything"
          body="Drop in a lecture PDF. Get flashcards, a quiz, a study guide, and a summary per topic. Approve what you trust before students see it."
        />
        <FeatureCard
          eyebrow="For students"
          title="Study your way"
          body="Flashcards, quizzes, guides, summaries — same material, your pick. Your progress is yours. Your professor only sees the class-level picture."
        />
      </section>
    </main>
  );
}

function FeatureCard({
  eyebrow,
  title,
  body,
}: {
  eyebrow: string;
  title: string;
  body: string;
}) {
  return (
    <article className="rounded-2xl border border-zinc-200 bg-white p-6 text-left dark:border-zinc-800 dark:bg-zinc-950">
      <p className="text-xs uppercase tracking-wide text-zinc-500">{eyebrow}</p>
      <h2 className="mt-2 text-lg font-semibold tracking-tight">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{body}</p>
    </article>
  );
}
