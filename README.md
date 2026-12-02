# intellED

Practice-problem web app for students (O/A Levels, SSC/HSC, IELTS, SAT and more), built with Next.js, Supabase and OpenAI. Students pick a topic, get a problem set, submit it once, and receive a score with per-question feedback. Problem sets can be in English or Bengali.

Two kinds of practice:

- **Curated practice** (`/practice`): problem sets from a question bank stored in Supabase (`static_question_sets`), picked by education type → subject → topic. Answer keys are stored. Currently live: O Level Maths and O Level Physics.
- **AI practice** (`/ai-practice`): the student types any topic and OpenAI writes a 10-question set. OpenAI also grades it.

## Quick start

1. Create a Supabase project.
2. Run the SQL files in the Supabase SQL editor (see [Database setup](#database-setup)).
3. Copy `.env.example` to `.env.local` and fill it in (see [Environment variables](#environment-variables)).
4. Install and run:

```bash
npm install
npm run dev
```

Other scripts: `npm run build` (uses webpack) and `npm run lint`. There is no test suite.

## Pages

| Route | What it is | Access |
| --- | --- | --- |
| `/` | Landing page | Public |
| `/practice` | Curated practice: pick a topic and start a set | Signed in |
| `/practice/[id]` | Solve a set and see results | Signed in |
| `/ai-practice` | AI practice: generate a set from any topic | Signed in |
| `/ai-practice/[id]` | Solve an AI set and see results | Signed in |
| `/profile` | Dashboard: progress, topic mastery, streak, badges, past attempts, subscription | Signed in |
| `/leaderboard` | Top 10 by attempts, then average score | Public |
| `/pricing` | Plans | Public |
| `/billing/manual` | bKash manual payment request (off unless `ENABLE_MANUAL_BILLING=true`) | Signed in |
| `/admin/payments` | Approve/reject payment requests, refresh catalog and plan caches (`/admin` redirects here) | Emails in `ADMIN_EMAILS` |
| `/auth/sign-in`, `/auth/sign-up`, `/auth/forgot-password`, `/auth/reset-password` | Email/password auth, plus Google sign-in | Public |
| `/about`, `/contact`, `/privacy`, `/terms` | Static pages | Public |

`/practice-static` is an old route that redirects to `/practice`.

## How it works

### Generating a set
Server actions in `src/app/actions/worksheet.ts`:

1. Rate-limit the request (in-memory, per server instance).
2. Validate input with Zod.
3. Consume one credit for the set type (`consume_worksheet_credit` in Postgres).
4. Build the set: either call OpenAI (AI) or pick the next variant from the question bank (curated).
5. Save it. If anything fails after the credit was taken, the credit is refunded.

### Difficulty
Users can choose easy, medium, hard or **auto**:

- **AI sets, auto:** based on the user's overall average score (`user_learning_stats`): 80+ → hard, 50–79 → medium, below 50 → easy, no attempts → medium.
- **Curated sets, auto:** per topic, from `user_topic_mastery.recommended_difficulty` (defaults to easy). It rises and falls with recent results on that topic.

### Grading
Each set can be submitted once.

- **Curated:** the answer is first compared to the stored key, both as text and with the equivalence checks in `src/lib/grading/` (e.g. matching numbers and math expressions written differently). Only answers that don't match are sent to OpenAI.
- **AI:** OpenAI grades every answer. The local equivalence checks can still turn an AI "wrong" into "right".

After grading, the attempt is saved, triggers update stats, mastery and the leaderboard, and notifications are created for level-ups and new badges.

### Gamification
XP and 9 levels, badges, weekly challenges, daily streaks (time zone from `NEXT_PUBLIC_APP_TIME_ZONE`, default UTC), a leaderboard and in-app notifications. Definitions are in `src/lib/gamification/types.ts`.

### Billing
- Everyone starts on **Free**: 5 curated + 2 AI sets for the lifetime of the account.
- Paid plans (monthly, BDT): curated-only (Essential, Focus, Scholar), AI-only (AI Spark, AI Flow, AI Master) and hybrid (Plus, Pro, Elite). Prices and limits are in `supabase-billing.sql`.
- Payment was a manual bKash flow: the user sends money and submits a request, and an admin approves it. **It is currently disabled**; set `ENABLE_MANUAL_BILLING=true` to turn it back on.
- A dummy "subscribe instantly" flow exists for testing. It works outside production, or in production with `ALLOW_DUMMY_BILLING=true`.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server-only admin access (billing, catalog, payments) |
| `OPENAI_API_KEY` | Yes | OpenAI access |
| `OPENAI_MODEL` | Yes | Model for generation and grading, e.g. `gpt-5-mini` |
| `NEXT_PUBLIC_SITE_URL` | No | Public URL for page metadata and links in payment emails (default `https://intelled.org`) |
| `ADMIN_EMAILS` | For admin | Comma-separated emails allowed into `/admin` |
| `NEXT_PUBLIC_ENABLE_TURNSTILE` | No | `true` to show the Cloudflare Turnstile captcha on auth forms |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | With Turnstile | Turnstile site key |
| `NEXT_PUBLIC_APP_TIME_ZONE` | No | Time zone for streak days (default `UTC`) |
| `ENABLE_MANUAL_BILLING` | No | `true` to enable bKash manual payments |
| `NEXT_PUBLIC_BKASH_PAYMENT_NUMBER` | With manual billing | bKash number shown to users |
| `RESEND_API_KEY` | With manual billing | Sends payment emails via Resend |
| `EMAIL_FROM_ADDRESS` | With manual billing | Sender for those emails |
| `ADMIN_NOTIFICATION_EMAIL` | With manual billing | Gets notified of new payment requests |
| `ALLOW_DUMMY_BILLING` | No | `true` to allow the dummy subscribe flow in production |
| `OPENAI_INPUT_COST_PER_1M`, `OPENAI_OUTPUT_COST_PER_1M` | No | Override token prices used in cost logging |
| `OPENAI_DEBUG_LOGS` | No | `true` to log OpenAI request details |

## Database setup

The schema is split across `supabase-*.sql` files at the repo root. They have no numbering, so run them in this order, which follows their dependencies:

1. `supabase-schema.sql`: profiles, worksheets, attempts, base tables
2. `supabase-profile-updates.sql`
3. `supabase-language-updates.sql`
4. `supabase-static-practice.sql`
5. `supabase-static-practice-difficulty.sql`
6. `supabase-static-practice-variants.sql`
7. `supabase-static-practice-latex.sql`
8. `supabase-static-practice-number-skills-easy.sql`: seed content
9. `supabase-streak.sql`
10. `supabase-gamification.sql`
11. `supabase-user-learning-stats.sql`
12. `supabase-leaderboard-stats.sql`
13. `supabase-billing.sql`: plans, subscriptions, usage counters, credit functions
14. `supabase-billing-source-plans.sql`: migration from the old weekly/monthly/yearly plans (harmless on a fresh DB)
15. `supabase-free-plan-split-limits.sql`: migration to the split 5 curated + 2 AI free limit (harmless on a fresh DB)
16. `supabase-worksheet-plan-limit.sql`: replaces the "keep last 10 sets" trigger with a plan-aware one
17. `supabase-manual-payments.sql`
18. `supabase-notifications.sql`
19. `supabase-notification-counters.sql`
20. `supabase-curriculum-catalog.sql`: subject/topic labels and sort order
21. `supabase-topic-keys.sql`
22. `supabase-topic-mastery.sql`

This order hasn't been tested end to end on a fresh project. Most files use `if not exists` / `create or replace`, so re-running one is usually safe.

Much of the logic lives in Postgres: triggers keep `user_learning_stats`, `user_topic_mastery`, `leaderboard_stats` and the notification counters in sync, and remove old problem sets beyond the plan's limit.

## Project structure

```
middleware.ts         Refreshes the Supabase session on /practice and /profile
src/app/              Pages (App Router)
src/app/actions/      Server actions (worksheet, billing, manual-billing, catalog, notifications, profile)
src/components/       UI components
src/lib/openai.ts     OpenAI calls: generation and grading (JSON-schema output)
src/lib/worksheet/    Set creation, question bank, difficulty, grading, limits
src/lib/grading/      Local answer normalization and equivalence checks
src/lib/billing/      Plans, subscriptions, credits, manual payments
src/lib/gamification/ Levels, badges, challenges, leaderboard
src/lib/notifications/ In-app notifications and payment emails
src/lib/supabase/     Supabase clients (browser, server, public, admin)
src/lib/security/     Rate limiting
src/lib/auth.ts       requireUser / requireAdminUser
supabase-*.sql        Database schema and migrations
```
