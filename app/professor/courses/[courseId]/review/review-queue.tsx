"use client";
import { useState, useTransition } from "react";
import type { ArtifactKind } from "@prisma/client";
import { ArtifactRenderer } from "@/components/artifact-renderer";

type Artifact = {
  id: string;
  kind: ArtifactKind;
  content: unknown;
  approved: boolean;
};
type Topic = { id: string; name: string; artifacts: Artifact[] };

const KIND_LABEL: Record<ArtifactKind, string> = {
  FLASHCARDS: "Flashcards",
  QUIZ: "Quiz",
  STUDY_GUIDE: "Study guide",
  SUMMARY: "Summary",
};

export function ReviewQueue({ topics }: { topics: Topic[] }) {
  const [activeTopic, setActiveTopic] = useState(topics[0]?.id ?? null);
  const topic = topics.find((t) => t.id === activeTopic);

  return (
    <div className="grid gap-6 sm:grid-cols-[14rem_1fr]">
      <aside className="space-y-1">
        {topics.map((t) => {
          const approved = t.artifacts.filter((a) => a.approved).length;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTopic(t.id)}
              className={`block w-full rounded-md px-3 py-2 text-left text-sm ${
                t.id === activeTopic
                  ? "bg-zinc-900 text-white dark:bg-white dark:text-black"
                  : "hover:bg-zinc-100 dark:hover:bg-zinc-900"
              }`}
            >
              <div className="font-medium">{t.name}</div>
              <div className="text-xs opacity-70">
                {approved} / {t.artifacts.length} approved
              </div>
            </button>
          );
        })}
      </aside>
      <div className="space-y-6">
        {topic?.artifacts.map((a) => (
          <ArtifactCard key={a.id} artifact={a} kindLabel={KIND_LABEL[a.kind]} />
        ))}
      </div>
    </div>
  );
}

function ArtifactCard({
  artifact,
  kindLabel,
}: {
  artifact: Artifact;
  kindLabel: string;
}) {
  const [approved, setApproved] = useState(artifact.approved);
  const [content, setContent] = useState(artifact.content);
  const [pending, startTransition] = useTransition();

  async function patch(action: "approve" | "regenerate") {
    const res = await fetch(`/api/artifacts/${artifact.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (!res.ok) return;
    const data = (await res.json()) as { approved: boolean; content: unknown };
    setApproved(data.approved);
    setContent(data.content);
  }

  return (
    <div
      className={`rounded-2xl border bg-white p-6 dark:bg-zinc-950 ${
        approved
          ? "border-green-300 dark:border-green-900"
          : "border-zinc-200 dark:border-zinc-800"
      }`}
    >
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-wide text-zinc-500">{kindLabel}</p>
          <p className="text-xs">
            {approved ? "Approved — visible to students" : "Not approved — hidden"}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => startTransition(() => patch("regenerate"))}
            disabled={pending}
            className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:hover:bg-zinc-900"
          >
            {pending ? "Working…" : "Regenerate"}
          </button>
          <button
            onClick={() => startTransition(() => patch("approve"))}
            disabled={pending || approved}
            className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
          >
            {approved ? "Approved" : "Approve"}
          </button>
        </div>
      </div>
      <ArtifactRenderer artifactId={artifact.id} kind={artifact.kind} content={content} />
    </div>
  );
}
