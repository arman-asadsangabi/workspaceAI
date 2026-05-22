"use client";
import { useEffect, useRef } from "react";
import { trackEvent } from "@/lib/track";
import { now } from "@/lib/now";
import type { StudyGuide } from "@/lib/schemas";

export function StudyGuideView({
  artifactId,
  content,
}: {
  artifactId: string;
  content: StudyGuide;
}) {
  const startedAt = useRef<number | null>(null);
  useEffect(() => {
    startedAt.current = now();
    trackEvent(artifactId, "GUIDE_VIEWED", {});
    return () => {
      const start = startedAt.current;
      if (start == null) return;
      const msSpent = now() - start;
      if (msSpent > 2_000) trackEvent(artifactId, "SESSION_TIME", { msSpent });
    };
  }, [artifactId]);

  return (
    <article className="mx-auto max-w-2xl space-y-8">
      {content.sections.map((s, i) => (
        <section key={i}>
          <h3 className="text-lg font-semibold tracking-tight">{s.heading}</h3>
          <div className="mt-2 whitespace-pre-line leading-relaxed text-zinc-700 dark:text-zinc-300">
            {s.body}
          </div>
        </section>
      ))}
    </article>
  );
}
