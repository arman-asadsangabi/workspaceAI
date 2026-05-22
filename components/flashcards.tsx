"use client";
import { useState } from "react";
import { trackEvent } from "@/lib/track";
import type { Flashcards } from "@/lib/schemas";

export function FlashcardsView({
  artifactId,
  content,
}: {
  artifactId: string;
  content: Flashcards;
}) {
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const card = content.cards[idx];

  function flip() {
    if (!flipped) trackEvent(artifactId, "FLASHCARD_FLIPPED", { cardId: card.id });
    setFlipped((f) => !f);
  }

  function rate(knew: boolean) {
    trackEvent(artifactId, "FLASHCARD_RATED", { cardId: card.id, knew });
    setFlipped(false);
    setIdx((i) => Math.min(i + 1, content.cards.length - 1));
  }

  return (
    <div className="mx-auto max-w-xl">
      <div className="text-sm text-zinc-500">
        Card {idx + 1} of {content.cards.length}
      </div>
      <button
        type="button"
        onClick={flip}
        className="mt-3 block w-full min-h-[14rem] rounded-2xl border border-zinc-200 bg-white p-8 text-left text-lg shadow-sm transition hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950"
      >
        <span className="text-xs uppercase tracking-wide text-zinc-500">
          {flipped ? "Back" : "Front"}
        </span>
        <p className="mt-2 leading-relaxed">{flipped ? card.back : card.front}</p>
      </button>
      <div className="mt-6 flex justify-between gap-3">
        <button
          onClick={() => rate(false)}
          className="flex-1 rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
        >
          Didn&apos;t know
        </button>
        <button
          onClick={() => rate(true)}
          className="flex-1 rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
        >
          Knew it
        </button>
      </div>
    </div>
  );
}
