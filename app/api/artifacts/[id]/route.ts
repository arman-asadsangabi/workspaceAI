import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { regenerateArtifact } from "@/lib/generation";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await requireRole("PROFESSOR");
  const { id } = await params;
  const { action } = (await request.json()) as { action?: "approve" | "regenerate" };

  // Ownership check: artifact must belong to a course taught by this professor.
  const artifact = await db.studyArtifact.findUnique({
    where: { id },
    include: { topic: { include: { course: { select: { professorId: true } } } } },
  });
  if (!artifact || artifact.topic.course.professorId !== user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (action === "approve") {
    const updated = await db.studyArtifact.update({
      where: { id },
      data: { approved: true },
    });
    return NextResponse.json({ approved: updated.approved, content: updated.content });
  }
  if (action === "regenerate") {
    try {
      const updated = await regenerateArtifact(id);
      return NextResponse.json({ approved: updated.approved, content: updated.content });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "regen failed" },
        { status: 500 },
      );
    }
  }
  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
