import { db } from "./db";
import { extractText } from "./extract";
import { generateArtifactsForTopic, splitIntoTopics } from "./generation";

// Runs the full ingest pipeline for a Material. Designed to be called from
// a background fetch (System 1 §4 of plan) — the upload route returns 202
// and POSTs to /api/ingest/process to drive this.
export async function processMaterial(materialId: string) {
  const material = await db.material.findUniqueOrThrow({ where: { id: materialId } });
  try {
    // 1. Extract text if not already present
    let rawText = material.rawText;
    if (!rawText) {
      // The upload route stores the file in Supabase Storage and writes
      // a presigned URL into fileUrl. Pull the bytes back here.
      const response = await fetch(material.fileUrl);
      if (!response.ok) throw new Error(`Fetch material file: ${response.status}`);
      const buffer = Buffer.from(await response.arrayBuffer());
      rawText = await extractText(buffer, material.fileName);
      await db.material.update({ where: { id: materialId }, data: { rawText } });
    }

    // 2. Split into topics
    const { topics } = await splitIntoTopics(rawText);

    // 3. Create Topic rows + generate artifacts for each
    const created = await Promise.all(
      topics.map((t, i) =>
        db.topic.create({
          data: {
            courseId: material.courseId,
            materialId: material.id,
            name: t.name,
            sourceText: t.sourceText,
            orderIndex: i,
          },
        }),
      ),
    );

    // Generate in series to avoid Anthropic rate-limit bursts on MVP plans.
    for (const topic of created) {
      await generateArtifactsForTopic(topic.id).catch((err) =>
        console.error(`[ingest] gen failed for topic ${topic.id}:`, err),
      );
    }

    await db.material.update({
      where: { id: materialId },
      data: { status: "READY", error: null },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await db.material.update({
      where: { id: materialId },
      data: { status: "FAILED", error: message },
    });
    throw err;
  }
}
