import type { MasteryBucket } from "@/lib/analytics";

const COLORS: Record<MasteryBucket, string> = {
  green: "bg-green-500",
  amber: "bg-amber-500",
  red: "bg-red-500",
  none: "bg-zinc-300 dark:bg-zinc-700",
};

export function MasteryBar({
  cells,
}: {
  cells: Array<{ topicName: string; bucketColor: MasteryBucket; mastery: number | null }>;
}) {
  return (
    <div className="flex gap-1">
      {cells.map((c, i) => (
        <span
          key={i}
          title={`${c.topicName}: ${
            c.mastery === null ? "no data" : `${Math.round(c.mastery * 100)}%`
          }`}
          className={`block h-3 w-6 rounded ${COLORS[c.bucketColor]}`}
        />
      ))}
    </div>
  );
}
