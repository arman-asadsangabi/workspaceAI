"use client";
import { useEffect, useState } from "react";

type Insight = { observation: string; suggestedAction: string };

export function InsightBanner({ courseId }: { courseId: string }) {
  const [data, setData] = useState<Insight | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/insight/${courseId}`);
        if (!res.ok) throw new Error();
        const json = (await res.json()) as Insight;
        if (!cancelled) setData(json);
      } catch {
        if (!cancelled)
          setData({
            observation: "Insight is temporarily unavailable.",
            suggestedAction: "Try refreshing in a minute.",
          });
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [courseId]);

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
      <p className="text-xs uppercase tracking-wide text-zinc-500">This week&apos;s insight</p>
      {loading ? (
        <p className="mt-2 animate-pulse text-sm text-zinc-500">Reading the class…</p>
      ) : (
        <>
          <p className="mt-2 text-base leading-relaxed">{data?.observation}</p>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            <span className="font-medium">Try:</span> {data?.suggestedAction}
          </p>
        </>
      )}
    </div>
  );
}
