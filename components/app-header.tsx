import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";

export async function AppHeader() {
  const user = await getCurrentUser();
  return (
    <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3">
        <Link href="/" className="text-sm font-semibold tracking-tight">
          workspaceAI
        </Link>
        {user && (
          <div className="flex items-center gap-4 text-sm">
            <span className="text-zinc-600 dark:text-zinc-400">
              {user.name} · {user.role.toLowerCase()}
            </span>
            <form action="/logout" method="post">
              <button className="text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50">
                Sign out
              </button>
            </form>
          </div>
        )}
      </div>
    </header>
  );
}
