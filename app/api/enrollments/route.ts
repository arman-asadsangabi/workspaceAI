import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";

export async function POST(request: Request) {
  const user = await requireRole("STUDENT");
  const { joinCode } = (await request.json()) as { joinCode?: string };
  if (!joinCode) return NextResponse.json({ error: "joinCode required" }, { status: 400 });

  const course = await db.course.findUnique({ where: { joinCode } });
  if (!course) return NextResponse.json({ error: "Invalid join code" }, { status: 404 });

  await db.enrollment.upsert({
    where: { userId_courseId: { userId: user.id, courseId: course.id } },
    update: {},
    create: { userId: user.id, courseId: course.id },
  });
  return NextResponse.json({ courseId: course.id });
}
