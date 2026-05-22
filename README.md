# workspaceAI

Adaptive learning platform — one input, many learners. A professor uploads course material once; Claude turns it into flashcards, quizzes, study guides, and summaries; each student studies their own way; the professor sees how the class diverges and where it's stuck.

Collaborators: arman, said, pritesh.

## Quick start

```bash
pnpm install
cp .env.example .env.local      # fill in Supabase + Anthropic keys
pnpm db:push                    # apply Prisma schema
pnpm dev                        # http://localhost:3007
```

You need a Supabase project (Postgres + Auth + Storage bucket `materials`) and an Anthropic API key. See `.env.example`.

## Branching

- `main` — integration branch. PR merges only; no direct pushes.
- `arman/*` — Arman's working branches.
- `said/*` — Said's working branches.
- `pritesh/*` — Pritesh's working branches.

See `CLAUDE.md` for the full architecture, layout, and conventions.
