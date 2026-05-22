"use client";
import { useState } from "react";

export function JoinCodePill({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignored — clipboard API may be unavailable in older browsers
    }
  }
  return (
    <button
      onClick={copy}
      className="mt-2 inline-flex items-center gap-2 rounded-full bg-zinc-100 px-3 py-1 font-mono text-xs text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
      title="Copy join code"
    >
      <span className="text-zinc-500">join:</span>
      <span>{code}</span>
      <span className="text-zinc-500">{copied ? "copied" : "↗"}</span>
    </button>
  );
}
