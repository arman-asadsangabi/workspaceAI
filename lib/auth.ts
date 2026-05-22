import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "./supabase/server";
import { db } from "./db";
import type { Role } from "@prisma/client";

// Returns the Prisma User for the current Supabase auth session, or null.
// On first sign-in (no DB row yet), we create one mirroring the Supabase user.
export async function getCurrentUser() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();
  if (!authUser) return null;

  const user = await db.user.upsert({
    where: { id: authUser.id },
    update: {},
    create: {
      id: authUser.id,
      email: authUser.email ?? `${authUser.id}@unknown.local`,
      name:
        (authUser.user_metadata?.name as string | undefined) ??
        authUser.email?.split("@")[0] ??
        "Anonymous",
      role: (authUser.user_metadata?.role as Role | undefined) ?? "STUDENT",
    },
  });
  return user;
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireRole(role: Role) {
  const user = await requireUser();
  if (user.role !== role) redirect("/");
  return user;
}
