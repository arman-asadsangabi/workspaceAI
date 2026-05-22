import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const BUCKET = process.env.SUPABASE_STORAGE_BUCKET || "materials";
const MAX_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB MVP cap (~30 pages typical PDF)

export async function POST(request: Request) {
  const user = await requireRole("PROFESSOR");
  const form = await request.formData();
  const file = form.get("file");
  const courseId = form.get("courseId");
  if (!(file instanceof File) || typeof courseId !== "string") {
    return NextResponse.json({ error: "file and courseId required" }, { status: 400 });
  }
  if (file.size > MAX_SIZE_BYTES) {
    return NextResponse.json({ error: "File exceeds 15 MB cap" }, { status: 413 });
  }
  const course = await db.course.findFirst({
    where: { id: courseId, professorId: user.id },
  });
  if (!course) return NextResponse.json({ error: "Course not found" }, { status: 404 });

  // Store original in Supabase Storage
  const storage = createSupabaseAdminClient().storage.from(BUCKET);
  const objectPath = `${courseId}/${Date.now()}-${file.name}`;
  const { error: uploadError } = await storage.upload(
    objectPath,
    Buffer.from(await file.arrayBuffer()),
    { contentType: file.type || "application/octet-stream", upsert: false },
  );
  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }
  const { data: signed } = await storage.createSignedUrl(objectPath, 60 * 60 * 24);
  if (!signed) {
    return NextResponse.json({ error: "Failed to sign URL" }, { status: 500 });
  }

  const material = await db.material.create({
    data: {
      courseId,
      fileName: file.name,
      fileUrl: signed.signedUrl,
      rawText: "",
      status: "PROCESSING",
    },
  });

  // Kick off processing in the background. We deliberately do NOT await this
  // so the upload request returns fast; the route polls for status.
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;
  fetch(`${appUrl}/api/materials/process`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ materialId: material.id }),
  }).catch((err) => console.error("[upload] background dispatch:", err));

  return NextResponse.json({ materialId: material.id }, { status: 202 });
}
