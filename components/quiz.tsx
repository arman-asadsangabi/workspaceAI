"use client";
import { useState, useRef, useEffect } from "react";
import { trackEvent } from "@/lib/track";
import { now } from "@/lib/now";
import type { Quiz } from "@/lib/schemas";

export function QuizView({
  artifactId,
  content,
}: {
  artifactId: string;
  content: Quiz;
}) {
  const [qIdx, setQIdx] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [done, setDone] = useState(false);
  const startedAt = useRef<number | null>(null);
  const sessionStart = useRef<number | null>(null);

  useEffect(() => {
    startedAt.current = now();
    sessionStart.current = now();
  }, []);

  const q = content.questions[qIdx];

  function choose(i: number) {
    if (chosen !== null) return;
    setChosen(i);
    const correct = i === q.correctIndex;
    const msSpent = now() - (startedAt.current ?? now());
    trackEvent(artifactId, "QUIZ_ANSWERED", {
      questionId: q.id,
      chosenIndex: i,
      correct,
      msSpent,
    });
    if (correct) setCorrectCount((c) => c + 1);
  }

  function next() {
    if (qIdx + 1 >= content.questions.length) {
      const msSpent = now() - (sessionStart.current ?? now());
      trackEvent(artifactId, "QUIZ_COMPLETED", {
        correctCount,
        totalCount: content.questions.length,
        msSpent,
      });
      setDone(true);
      return;
    }
    setQIdx((i) => i + 1);
    setChosen(null);
    startedAt.current = now();
  }

  if (done) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-zinc-200 bg-white p-8 text-center dark:border-zinc-800 dark:bg-zinc-950">
        <p className="text-sm uppercase tracking-wide text-zinc-500">Quiz complete</p>
        <p className="mt-2 text-4xl font-semibold">
          {correctCount} / {content.questions.length}
        </p>
        <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
          Keep going. Mastery comes from spaced repetition, not one sitting.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      <div className="text-sm text-zinc-500">
        Question {qIdx + 1} of {content.questions.length}
      </div>
      <div className="mt-3 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
        <p className="text-lg leading-relaxed">{q.prompt}</p>
        <div className="mt-5 grid gap-2">
          {q.choices.map((choice, i) => {
            const isChosen = chosen === i;
            const isCorrect = i === q.correctIndex;
            const showState = chosen !== null;
            return (
              <button
                key={i}
                onClick={() => choose(i)}
                disabled={chosen !== null}
                className={`rounded-md border px-4 py-3 text-left text-sm transition ${
                  showState && isCorrect
                    ? "border-green-500 bg-green-50 dark:bg-green-950"
                    : showState && isChosen
                      ? "border-red-500 bg-red-50 dark:bg-red-950"
                      : "border-zinc-300 bg-white hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:bg-zinc-800"
                }`}
              >
                {choice}
              </button>
            );
          })}
        </div>
        {chosen !== null && (
          <div className="mt-5 rounded-md bg-zinc-100 p-4 text-sm dark:bg-zinc-900">
            <p className="font-medium">
              {chosen === q.correctIndex ? "Correct." : "Not quite."}
            </p>
            <p className="mt-1 text-zinc-700 dark:text-zinc-300">{q.explanation}</p>
            <button
              onClick={next}
              className="mt-4 rounded-md bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-700 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
            >
              {qIdx + 1 >= content.questions.length ? "Finish" : "Next question"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
