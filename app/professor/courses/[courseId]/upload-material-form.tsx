"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function UploadMaterialForm({ courseId }: { courseId: string }) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    setStatus("Uploading…");
    const form = new FormData();
    form.append("file", file);
    form.append("courseId", courseId);
    const res = await fetch("/api/materials/upload", { method: "POST", body: form });
    if (!res.ok) {
      const { error } = await res.json().catch(() => ({ error: "Upload failed" }));
      setStatus(`Error: ${error}`);
      setUploading(false);
      return;
    }
    const { materialId } = (await res.json()) as { materialId: string };
    setStatus("Processing… (this can take 30–90 s)");
    pollStatus(materialId);
  }

  async function pollStatus(materialId: string) {
    let attempts = 0;
    const interval = setInterval(async () => {
      attempts++;
      const res = await fetch(`/api/materials/${materialId}/status`);
      if (!res.ok) return;
      const { status: s, error } = (await res.json()) as { status: string; error?: string };
      if (s === "READY") {
        clearInterval(interval);
        setStatus("Ready. Refreshing…");
        setUploading(false);
        router.refresh();
      } else if (s === "FAILED") {
        clearInterval(interval);
        setStatus(`Failed: ${error ?? "unknown error"}`);
        setUploading(false);
      } else if (attempts > 120) {
        clearInterval(interval);
        setStatus("Still processing — check back in a minute.");
        setUploading(false);
      }
    }, 3_000);
  }

  return (
    <form onSubmit={onSubmit} className="mt-3 flex max-w-md items-center gap-2">
      <input
        type="file"
        accept=".pdf,.docx,.pptx,.txt,.md"
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        className="text-sm"
      />
      <button
        type="submit"
        disabled={uploading || !file}
        className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
      >
        {uploading ? "Working…" : "Upload"}
      </button>
      {status && <span className="text-xs text-zinc-600 dark:text-zinc-400">{status}</span>}
    </form>
  );
}
