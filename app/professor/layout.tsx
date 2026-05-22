import { requireRole } from "@/lib/auth";
import { AppHeader } from "@/components/app-header";

export default async function ProfessorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRole("PROFESSOR");
  return (
    <>
      <AppHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">{children}</main>
    </>
  );
}
