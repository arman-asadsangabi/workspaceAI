"use client";
import { useEffect, useRef } from "react";
import { trackEvent } from "@/lib/track";
import { now } from "@/lib/now";
import type { Summary } from "@/lib/schemas";

export function SummaryView({
  artifactId,
  content,
}: {
  artifactId: string;
  content: Summary;
}) {
  const startedAt = useRef<number | null>(null);
  useEffect(() => {
    startedAt.current = now();
    trackEvent(artifactId, "SUMMARY_VIEWED", {});
    return () => {
      const start = startedAt.current;
      if (start == null) return;
      const msSpent = now() - start;
      if (msSpent > 2_000) trackEvent(artifactId, "SESSION_TIME", { msSpent });
    };
  }, [artifactId]);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
        <p className="text-xs uppercase tracking-wide text-zinc-500">TL;DR</p>
        <p className="mt-2 leading-relaxed text-zinc-800 dark:text-zinc-200">
          {content.tldr}
        </p>
      </div>
      <div>
        <p className="text-xs uppercase tracking-wide text-zinc-500">Key points</p>
        <ul className="mt-3 space-y-2">
          {content.keyPoints.map((p, i) => (
            <li
              key={i}
              className="rounded-md bg-zinc-100 px-4 py-2 text-sm leading-relaxed dark:bg-zinc-900"
            >
              {p}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
