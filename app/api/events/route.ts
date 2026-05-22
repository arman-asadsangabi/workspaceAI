import { NextResponse } from "next/server";
import { EventType, Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";

type EventBody = {
  artifactId: string;
  type: EventType;
  payload: Record<string, unknown>;
};

export async function POST(request: Request) {
  const user = await requireUser();
  const body = (await request.json()) as EventBody;
  if (!body.artifactId || !body.type) {
    return NextResponse.json({ error: "artifactId and type required" }, { status: 400 });
  }
  const artifact = await db.studyArtifact.findUnique({
    where: { id: body.artifactId },
    select: { topicId: true },
  });
  if (!artifact) return NextResponse.json({ error: "Unknown artifact" }, { status: 404 });

  await db.learningEvent.create({
    data: {
      userId: user.id,
      artifactId: body.artifactId,
      topicId: artifact.topicId,
      type: body.type,
      payload: (body.payload ?? {}) as Prisma.InputJsonValue,
    },
  });
  return NextResponse.json({ ok: true });
}
