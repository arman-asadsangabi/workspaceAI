import { NextResponse } from "next/server";
import { processMaterial } from "@/lib/ingest";

export const maxDuration = 300; // 5 min for the topic-split + 4 gens

export async function POST(request: Request) {
  const { materialId } = (await request.json()) as { materialId?: string };
  if (!materialId) {
    return NextResponse.json({ error: "materialId required" }, { status: 400 });
  }
  try {
    await processMaterial(materialId);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : String(err) },
      { status: 500 },
    );
  }
}
