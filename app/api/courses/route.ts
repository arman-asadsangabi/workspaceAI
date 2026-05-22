import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";

export async function POST(request: Request) {
  const user = await requireRole("PROFESSOR");
  const { title } = (await request.json()) as { title?: string };
  if (!title?.trim()) {
    return NextResponse.json({ error: "title required" }, { status: 400 });
  }
  const course = await db.course.create({
    data: { title: title.trim(), professorId: user.id },
  });
  return NextResponse.json({ courseId: course.id, joinCode: course.joinCode });
}
