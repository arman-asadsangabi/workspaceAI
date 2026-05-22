# workspaceAI — repo conventions

Adaptive learning platform. Professor uploads course material once; Claude turns it into flashcards, quizzes, study guides, and summaries; each student studies their own way; the professor sees how the class diverges and where it's stuck.

## Branching

- `main` is integration. **PR merges only, never direct pushes.**
- Personal branches: `arman/*`, `said/*`, `pritesh/*`. Branch off `main`, PR back.
- Force-push only on your own personal branches, never on `main`.

## Stack

- **Next.js 16 (App Router) + TypeScript** — one repo, frontend + API routes.
- **PostgreSQL via Supabase**, accessed through **Prisma** (`prisma/schema.prisma`).
- **Supabase Auth + Storage** for sessions and uploaded files.
- **Anthropic SDK** (`claude-sonnet-4-6` default) for topic-splitting, artifact generation, and the analytics insight pass. All model calls demand strict JSON, validated by **Zod** before persisting.
- **Tailwind v4** for styling. **Recharts** for analytics visuals.

## Layout

```
app/                  Next.js App Router
  page.tsx             landing; redirects signed-in users to /student or /professor
  login,signup,logout
  student/            STUDENT-only routes
  professor/          PROFESSOR-only routes
  api/                server routes (materials upload/process/status, courses,
                       enrollments, artifacts, events, insight)
components/           UI building blocks (artifact-renderer, flashcards, quiz, etc.)
lib/
  db.ts               Prisma client singleton
  supabase/           server, browser, and admin (service-role) clients
  anthropic.ts        SDK + JSON extractor
  schemas.ts          Zod schemas for artifact content + event payloads
  prompts.ts          all model prompts in one place
  extract.ts          PDF/DOCX/PPTX → text
  ingest.ts           upload → extract → topic-split → generate
  generation.ts       per-topic Claude calls for the four artifact kinds
  analytics.ts        class fingerprint + mastery + insight summary
  adaptation.ts       per-student artifact ordering (plain GROUP BY, no ML)
  auth.ts             requireUser / requireRole helpers
  track.ts            client-side LearningEvent emitter
middleware.ts         Supabase session refresh + /professor & /student gate
prisma/schema.prisma  data model (source of truth)
```

## Data model

See `prisma/schema.prisma`. Three things to remember:

1. **`StudyArtifact` is one table**, typed by `kind`, with content in a JSON column. Adding a 5th tool kind = add a Zod schema, prompt, and renderer.
2. **`LearningEvent` is append-only.** Every meaningful student interaction writes one row. Never update them. All analytics are computed from these rows.
3. **`topicId` is denormalized onto `LearningEvent`** so per-topic queries are fast.

## Running locally

```bash
pnpm install
cp .env.example .env.local      # fill in Supabase + Anthropic keys
pnpm db:push                    # apply Prisma schema to your DB
pnpm dev                        # http://localhost:3007
```

You need:

- A Supabase project (Database URL + anon key + service-role key) with a Storage bucket named `materials` (or whatever `SUPABASE_STORAGE_BUCKET` points to).
- An Anthropic API key.

## Supabase connection strings

- `DATABASE_URL` — **transaction pooler**, port 6543. Used by Prisma at runtime. Set `pgbouncer=true&connection_limit=1` in the URL.
- `DIRECT_URL` — used by Prisma migrations (`db push`, `migrate dev`). Two viable values:
  - **Local dev:** session pooler, port 5432 (same `aws-1-<region>.pooler.supabase.com` host). The "Direct connection" string at `db.<ref>.supabase.co:5432` is IPv6-only and fails on most home/office Wi-Fi.
  - **Vercel/CI:** same session pooler URL works; or the direct connection if your runtime supports IPv6.

Prisma reads from `.env`, not `.env.local`, so the `db:*` scripts route through `dotenv-cli`:

```json
"db:push": "dotenv -e .env.local -- prisma db push"
```

## Deploying (Vercel)

`vercel.json` sets the build command (`pnpm db:generate && pnpm build`) and bumps `maxDuration` for the two slow API routes (material processing, insight). Set the same env vars from `.env.example` in the Vercel project.

## Build order (mirrors the plan)

Phase 0 — skeleton (done): Next.js, Prisma schema, auth, role-gated routes.
Phase 1 — ingestion + generation (done): upload → extract → topic-split → generate four artifacts → store.
Phase 2 — student study experience (done): four renderers + `LearningEvent` writes.
Phase 3 — professor review gate (done): approve / regenerate per artifact; students only see `approved=true`.
Phase 4 — analytics (done): per-topic mastery + class fingerprint roster + second-pass Claude insight banner.
Phase 5 — adaptation + polish (done): per-student artifact ordering, momentum widget, per-student self-mastery view, polished empty states, Vercel config.

## Conventions

- Server Components by default. `"use client"` only when you need state, effects, or browser-only APIs.
- Use `db` from `lib/db` for Prisma. Never instantiate `PrismaClient` directly.
- Server-side Supabase calls go through `createSupabaseServerClient()`. Use the admin client (`createSupabaseAdminClient()`) only in server routes for privileged ops like Storage uploads — never import it into a client component.
- Validate every model response with Zod (`lib/schemas.ts`). Never persist raw model output.
- Centralize prompts in `lib/prompts.ts`. Tune wording in one place.
- Track every meaningful student interaction with `trackEvent()` from `lib/track`. If you're adding a new interaction, also extend `EventType` in the schema.

## Things to be careful about

- Pushing directly to `main` — don't.
- Mocking the database in tests — prefer integration against a real Supabase test schema.
- Sending raw events to Claude for insights — always send the digested stats from `summarizeForInsight()` instead, or token costs explode.
- File uploads larger than the 15 MB MVP cap — bump `MAX_SIZE_BYTES` and verify the upload route + Vercel limits before raising it.
