import type { StudentProgress } from "@/lib/student-progress";

// Calm progress display. Plan §6: "momentum, not a surveillance scoreboard."
// No red flags, no rankings — just what they did today and a gentle streak.
export function Momentum({ progress }: { progress: StudentProgress }) {
  if (progress.reviewsAllTime === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-300 bg-white px-5 py-4 text-sm text-zinc-600 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-400">
        Pick a course below to start studying. Your progress will show up here.
      </div>
    );
  }
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <Stat
        label="Today"
        value={progress.reviewsToday}
        unit={progress.reviewsToday === 1 ? "review" : "reviews"}
        hint={
          progress.reviewsToday === 0
            ? "A short session helps."
            : progress.reviewsToday < 5
              ? "Nice start."
              : "Strong session."
        }
      />
      <Stat
        label="Current streak"
        value={progress.streakDays}
        unit={progress.streakDays === 1 ? "day" : "days"}
        hint={
          progress.streakDays === 0
            ? "One review counts."
            : progress.streakDays < 3
              ? "Keep it rolling."
              : "Consistency wins."
        }
      />
      <Stat
        label="All time"
        value={progress.reviewsAllTime}
        unit={progress.reviewsAllTime === 1 ? "review" : "reviews"}
      />
    </div>
  );
}

function Stat({
  label,
  value,
  unit,
  hint,
}: {
  label: string;
  value: number;
  unit: string;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white px-5 py-4 dark:border-zinc-800 dark:bg-zinc-950">
      <p className="text-xs uppercase tracking-wide text-zinc-500">{label}</p>
      <p className="mt-1 flex items-baseline gap-1.5">
        <span className="text-2xl font-semibold tracking-tight">{value}</span>
        <span className="text-sm text-zinc-500">{unit}</span>
      </p>
      {hint && <p className="mt-1 text-xs text-zinc-500">{hint}</p>}
    </div>
  );
}
