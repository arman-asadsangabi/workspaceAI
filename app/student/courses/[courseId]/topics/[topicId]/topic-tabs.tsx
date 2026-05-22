"use client";
import { useState } from "react";
import type { ArtifactKind } from "@prisma/client";
import { ArtifactRenderer } from "@/components/artifact-renderer";

const LABELS: Record<ArtifactKind, string> = {
  FLASHCARDS: "Flashcards",
  QUIZ: "Quiz",
  STUDY_GUIDE: "Study guide",
  SUMMARY: "Summary",
};

type Artifact = { id: string; kind: ArtifactKind; content: unknown };

export function TopicTabs({ artifacts }: { artifacts: Artifact[] }) {
  const [activeId, setActiveId] = useState(artifacts[0].id);
  const active = artifacts.find((a) => a.id === activeId) ?? artifacts[0];

  return (
    <div>
      <div className="flex gap-2 border-b border-zinc-200 dark:border-zinc-800">
        {artifacts.map((a) => (
          <button
            key={a.id}
            onClick={() => setActiveId(a.id)}
            className={`-mb-px border-b-2 px-3 py-2 text-sm ${
              activeId === a.id
                ? "border-zinc-900 font-medium dark:border-white"
                : "border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-50"
            }`}
          >
            {LABELS[a.kind]}
          </button>
        ))}
      </div>
      <div className="mt-6">
        <ArtifactRenderer
          key={active.id}
          artifactId={active.id}
          kind={active.kind}
          content={active.content}
        />
      </div>
    </div>
  );
}
