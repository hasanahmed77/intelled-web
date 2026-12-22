# intellED

Practice-problem web app for O Level students, built with Next.js and Supabase. Students pick a subject and topic, get a problem set from our question bank, submit it once, and receive a score with per-question feedback. There is no AI at runtime: questions are written ahead of time and marked by code.

- **Practice** (`/practice`): Pearson Edexcel IGCSE Maths B worksheets by paper → topic → difficulty, generated from reviewed question templates and published to the `practice_*` tables. Marked on the server by the marking engine (mark-scheme points, follow-through, Venn diagrams); answer keys never reach the browser. Students can retry; best and latest scores are kept.
- Sets from before the restructure (AI and curated) are a read-only archive: `/practice/[id]`, listed on the profile under Archived sets.
- AI practice has been retired. Old `/ai-practice` links redirect to `/practice`; students' old AI sets stay viewable but can't be submitted.

The project is being restructured around Pearson Edexcel IGCSE papers, starting with Maths B. See [docs/backlog.md](docs/backlog.md).

## Quick start (local)

Needs Node 22 (see `.nvmrc`; CI uses the same) and Docker. Other Node versions mostly work but can produce a `package-lock.json` CI rejects; after changing dependencies run `npm run lock:refresh`.

```bash
npm install
npm run db:start
```

`db:start` runs a local Supabase on ports 553xx and applies every migration in `supabase/migrations/`. Copy `.env.example` to `.env.local` and fill the Supabase values from `npm run db:status` (API URL, anon key, service role key). Then:

```bash
npm run dev
```

## Scripts and tests

| Command | What it does |
| --- | --- |
| `npm run dev` / `build` / `start` | Next.js dev server, production build (webpack), production server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, no emit |
| `npm test` | Unit tests (Vitest), `*.test.ts` next to the code |
| `npm run test:coverage` | Unit tests with coverage; fails if `src/features/marking` drops below 95% (CI runs this) |
| `npm run test:e2e` | End-to-end smoke tests (Playwright) against the local Supabase; starts a dev server on port 3100 and creates a fresh test user each run |
| `npm run db:start` / `db:stop` / `db:status` | Local Supabase (database, auth and API only) |
| `npm run db:reset` | Rebuild the local database from the migrations |
| `npm run test:integration` | Integration tests against the local Supabase: migrations, row-level security, publishing |
| `npm run sources:fetch -- maths-b` | Download the subject's Pearson reference PDFs into git-ignored `sources/` |
| `npm run sources:extract -- maths-b [--pages]` | Text (and with `--pages`, page images) next to each fetched PDF; needs poppler |
| `npm run content:status -- maths-b` | Where every paper/topic is: patterns, draft/approved templates, missing difficulties, uncovered spec points, latest production publish |
| `npm run content:new -- maths-b topic <topic>` / `template <paper> <topic> <name> ["<pattern>"]` | Start a pattern catalogue or a draft template from a starter file (never overwrites) |
| `npm run content:pipeline -- maths-b <paper> <topic> [--no-e2e]` | check → build → publish to the local database → e2e spot check for that topic |
| `npm run content:stress -- maths-b [topic] [--seeds 300]` | Many seeds per difficulty per template: failing seeds and difficulties with too little variety |
| `npm run content:approve -- maths-b <notes.json>` | Approve reviewed drafts and log why (stress-checked first; writes nothing unless all pass) |
| `npm run content:gaps -- maths-b` | Answer types used and needs flagged across every pattern catalogue (run before writing templates) |
| `npm run content:check -- maths-b` | Check every question template (topic/spec refs, generation, self-checks, LaTeX, variety; copying against past papers if fetched) |
| `npm run content:sample -- <template file> <difficulty> [seed] [count]` | Print generated questions with answers, mark scheme and explanation (for authoring) |
| `npm run content:build -- maths-b <paper> <topic> [--include-drafts]` | Build one topic's worksheets and show the mix (no database) |
| `npm run content:review -- maths-b` | Generate samples for the review page at `/admin/review` (admins, local dev): approve or reject each template |
| `npm run content:publish -- maths-b` | Build worksheets and show what would change in the database; `--apply` writes. Local Supabase unless `PUBLISH_SUPABASE_URL` and `PUBLISH_SUPABASE_SERVICE_ROLE_KEY` are set, or saved in the git-ignored `.env.publish.local` (read only with `--confirm`) (then `--confirm <host>` is required, it refuses to run if only one of them is set, and the publish is recorded in `content/<subject>/publish-log.json`: commit it) |
| `npm run lock:refresh` | Rewrite `package-lock.json` with CI's npm (needs Docker); run after changing dependencies |

CI (`.github/workflows/ci.yml`) runs the no-AI guard, lint, typecheck, unit tests with coverage thresholds, content checks and build; then integration and e2e tests against a fresh local Supabase.

## Pages

| Route | What it is | Access |
| --- | --- | --- |
| `/` | Landing page | Public |
| `/practice` | Catalogue: subjects → papers → topics | Signed in |
| `/practice/topics/[subject]/[paper]/[topic]` | Worksheets 1–10 per difficulty, with best and latest scores | Signed in |
| `/practice/worksheets/[worksheetId]` | Solve a worksheet (draft kept in the browser until submitted) | Signed in |
| `/practice/attempts/[attemptId]` | Results: marks per part, mark scheme, explanations, try again | Signed in (own attempts only) |
| `/practice/[id]` | Archived legacy set (read-only) | Signed in |
| `/profile` | Dashboard: progress, topic mastery, streak, badges, past attempts, subscription | Signed in |
| `/leaderboard` | Top 10 by attempts, then average score | Public |
| `/pricing` | Plans | Public |
| `/billing/manual` | Manual payment request (Bangla QR or bKash) (off unless `ENABLE_MANUAL_BILLING=true`) | Signed in |
| `/admin/payments` | Approve/reject payment requests, refresh catalog and plan caches (`/admin` redirects here) | Emails in `ADMIN_EMAILS` |
| `/auth/sign-in`, `/auth/sign-up`, `/auth/forgot-password`, `/auth/reset-password` | Email/password auth, plus Google sign-in | Public |
| `/about`, `/contact`, `/privacy`, `/terms` | Static pages | Public |

Old routes: `/practice-static` and `/ai-practice` redirect to `/practice`; `/ai-practice/[id]` redirects to `/practice/[id]`.

## How it works

### Worksheets
Students pick a worksheet (or follow the guided path), answer in the browser and submit. `submitWorksheetAction` (`src/features/worksheets/actions.ts`) rate-limits the request (Postgres counter), marks it on the server with the marking engine against the answer keys, stores the attempt and redirects to `/practice/attempts/[id]`. Retries are allowed. Database triggers then update the streak, XP, level, badges, weekly challenge, stats and leaderboard, and notifications are created for level-ups and new badges.

### Legacy sets
Sets from before the restructure stay in `worksheets` / `worksheet_attempts` as a read-only archive (L-1). Their attempts still count in stats and on the leaderboard.

### Gamification
XP and 9 levels, badges, weekly challenges, daily streaks (time zone from `NEXT_PUBLIC_APP_TIME_ZONE`, default UTC), a leaderboard and in-app notifications. Definitions are in `src/features/gamification/types.ts`.

### Billing
- Everyone starts on **Free**: 5 curated sets for the lifetime of the account.
- Paid plans (monthly, BDT): Essential, Focus, Scholar. The AI-only and hybrid plans still exist in the database but are hidden from `/pricing`; billing gets simplified later (backlog E14). Plans are seeded in `supabase/migrations/*_billing.sql`.
- Payment was a manual bKash flow: the user sends money and submits a request, and an admin approves it. **It is currently disabled**; set `ENABLE_MANUAL_BILLING=true` to turn it back on.
- A dummy "subscribe instantly" flow exists for testing. It works outside production, or in production with `ALLOW_DUMMY_BILLING=true`.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server-only admin access (billing, catalog, payments) |
| `NEXT_PUBLIC_SITE_URL` | No | Public URL for page metadata and links in payment emails (default `https://intelled.org`) |
| `ADMIN_EMAILS` | For admin | Comma-separated emails allowed into `/admin` |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Production | Cloudflare Turnstile site key. When set, the captcha is required on sign-in, sign-up and password reset |
| `NEXT_PUBLIC_ENABLE_TURNSTILE` | No | `false` switches the captcha off even when a site key is set |
| `OPENAI_API_KEY` | No | Turns on second opinions for written ("explain") answers (M-12), with `OPENAI_MARKING_MODEL`. Without both, written answers are marked by the rules alone |
| `OPENAI_MARKING_MODEL` | No | The OpenAI model used for those second opinions |
| `WRITTEN_AI_DAILY_BUDGET` | No | Most second opinions per day across all students (default 4000); `0` turns them off |
| `NEXT_PUBLIC_APP_TIME_ZONE` | No | Time zone for streak days (default `UTC`) |
| `ENABLE_MANUAL_BILLING` | No | `true` to enable bKash manual payments |
| `NEXT_PUBLIC_BKASH_PAYMENT_NUMBER` | With manual billing | bKash number shown to users |
| `RESEND_API_KEY` | With manual billing | Sends payment emails via Resend |
| `EMAIL_FROM_ADDRESS` | With manual billing | Sender for those emails |
| `ADMIN_NOTIFICATION_EMAIL` | With manual billing | Gets notified of new payment requests |
| `ALLOW_DUMMY_BILLING` | No | `true` to allow the dummy subscribe flow in production |

## Database

The schema lives in `supabase/migrations/`, applied in filename order. The first 22 files are the original `supabase-*.sql` files, ordered by when they were added; later files are new changes.

- **Local:** `npm run db:start` applies them all; `npm run db:reset` rebuilds from scratch.
- **New change:** add a new file with `npx supabase migration new <name>`. Never edit an applied migration.
- **Production:** in sync with the migrations since 2026-12-07 (the hand-built schema was reconciled in `20261201000001_reconcile_with_production.sql`). Apply new migrations with `npx supabase db push --remote` after `npx supabase link`; check first with `--dry-run`.

Much of the logic lives in Postgres: triggers keep `user_learning_stats`, `user_topic_mastery`, `leaderboard_stats` and the notification counters in sync, and remove old problem sets beyond the plan's limit.

## Project structure

Code is grouped by feature. A feature folder holds its server actions (`actions.ts`), data access (`data.ts`), types and components; pages in `src/app/` stay thin.

```
middleware.ts               Refreshes the Supabase session on /practice and /profile
src/app/                    Routes only: thin pages that call features
src/features/admin/         Admin actions (refresh catalog and plan caches)
src/features/auth/          requireUser / requireAdminUser, auth forms, captcha
src/features/billing/       Plans, subscriptions, credits, manual bKash payments
src/features/content/       Topic lists and question template format
src/features/gamification/  XP, levels, badges, challenges, streaks, leaderboard
src/features/marking/       Marking engine: answer types, part marking, feedback (pure, no DB)
src/features/notifications/ In-app notifications and payment emails
src/features/practice/      Legacy sets archive (read-only)
src/features/worksheets/    Worksheet flow: catalogue, answer inputs, server marking, attempts
src/features/profile/       Profile dashboard and data
src/shared/layout/          Navbar and footer
src/shared/lib/             Small utilities (rate limiting, seeded RNG)
src/shared/supabase/        Supabase clients (browser, server, public, admin)
src/shared/ui/              Generic UI components
content/<subject>/          Source list and topic lists per subject
scripts/                    fetch-sources, refresh-lockfile
supabase/migrations/        Database schema and migrations
tests/e2e/                  Playwright smoke tests
docs/backlog.md             Restructure backlog and sprint plan
```
