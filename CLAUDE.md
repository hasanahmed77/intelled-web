# intellED

Practice-problem app for students across O/A Levels, SSC, HSC, IELTS, GRE, SAT and school subjects, in English and Bengali. Two kinds of problem sets:

- **Curated** (`source = "static"`): drawn from the question bank in `static_question_sets`, with stored answer keys (`worksheet_answer_keys`). Page: `/practice`. Live subjects: O Level Maths and O Level Physics.
- **AI** (`source = "ai"`): OpenAI writes the questions from a free-text topic. Page: `/ai-practice`.

See README.md for routes, env vars and the SQL run order.

# Stack

- **Frontend:** Next.js 16 (App Router), React 18, TypeScript, Tailwind CSS, MathJax, MathLive (math answer input)
- **Backend:** Next.js Server Actions (`src/app/actions/`)
- **Database/Auth:** Supabase (PostgreSQL + Row-Level Security + Supabase Auth, email/password and Google)
- **AI:** OpenAI API, JSON-schema structured output, for AI generation and for grading
- **Validation:** Zod
- **Other:** Cloudflare Turnstile (optional captcha), Resend (payment emails)

# Project structure

```
middleware.ts         - Refreshes the Supabase session only; does not block access
src/app/              - Pages (App Router)
src/app/actions/      - Server Actions
src/components/       - Shared UI components
src/lib/openai.ts     - OpenAI calls (generation + grading)
src/lib/worksheet/    - Set creation, question bank, difficulty, grading, limits
src/lib/grading/      - Local answer normalization / equivalence checks
src/lib/billing/      - Plans, subscriptions, credits, manual bKash payments
src/lib/gamification/ - Levels, badges, weekly challenges, leaderboard
src/lib/notifications/- In-app notifications, payment emails
src/lib/profile/      - Profile and learning-stats helpers
src/lib/security/     - Rate limiting
src/lib/auth.ts       - requireUser / requireAdminUser / isAdminEmail
src/lib/supabase/     - Supabase clients (client, server, public-server, admin)
supabase-*.sql        - Schema and migrations (no numbering; order is in README)
```

# Key conventions

- DB-facing code lives in `src/lib/`. Pages and actions call these helpers, not Supabase directly. Existing exceptions: `src/app/actions/profile.ts` and `src/components/navbar-client.tsx` query tables directly, and the auth forms call `supabase.auth`. Don't add more.
- **Auth is enforced per page/action, not by middleware.** Protected pages call `requireUser("/path")`; admin pages call `requireAdminUser`. Every new protected page or server action must do the same. Admins are the emails in `ADMIN_EMAILS`.
- **Set sizes:** AI sets have 10 questions. The OpenAI schema uses minItems/maxItems 10 and the Zod schema uses `.length(10)` in `src/lib/openai.ts`; change both together. Curated sets use however many questions the bank variant has.
- **Credits:** every set creation calls `consumeWorksheetCredit(userId, "ai" | "static")` before doing work and `refundWorksheetCredit` if it fails afterwards. Keep that pairing.
- **One attempt per set:** `submitAttemptAction` rejects a second submission.
- **Grading:** curated answers are checked locally against the key first (`src/lib/grading/`); only mismatches go to OpenAI. AI sets are graded by OpenAI, and the local equivalence checks can still mark an answer correct.
- **Difficulty `auto`:** AI sets use the overall average score (`user_learning_stats`: 80+ hard, 50+ medium, else easy). Curated sets use per-topic `user_topic_mastery.recommended_difficulty` (default easy).
- **Curated variants:** each topic/difficulty has several bank variants; `user_static_topic_progress.next_variant_index` rotates through them.
- **Rate limiting** (`assertRateLimit`) is an in-memory map, so limits apply per server instance only.
- Mathematical notation: inline LaTeX only `\( ... \)`, never block/display LaTeX.
- A lot of logic is in Postgres triggers and functions: stats (`user_learning_stats`, `user_topic_mastery`, `leaderboard_stats`, `user_notification_counters`), credit counting, and deleting old sets beyond the plan's limit (`supabase-worksheet-plan-limit.sql`). Check the SQL files before re-implementing any of these in TypeScript.
- DB changes go in a new or existing `supabase-*.sql` file using `if not exists` / `create or replace`, and README's run order must be updated.

# Caching

- `listActivePlans()`: `unstable_cache`, 1 hr, tag `billing-plans`.
- `listStaticQuestionBankOptions()` (curated catalog): `unstable_cache`, 1 hr, tag `static-question-bank-options`.
- Leaderboard: `unstable_cache`, 5 min, tag `leaderboard`; revalidated after each submission.
- Admins can refresh the catalog and plan caches via `src/app/actions/catalog.ts`.
- `fetchProfile`, `fetchUserLearningStats`, `fetchUserBadges`, `fetchCurrentChallengeProgress` use React `cache()` (per-request dedupe only).
- Do NOT use the `'use cache'` directive or enable `cacheComponents: true` in next.config.js. It turns on full dynamicIO mode and requires Suspense around every uncached DB call, which is too invasive for this project.

# Billing

- Free plan: 5 curated + 2 AI sets for the lifetime of the account.
- Paid plans (monthly, priced in BDT): curated-only `curated_essential` / `curated_focus` / `curated_scholar`, AI-only `ai_spark` / `ai_flow` / `ai_master`, hybrid `hybrid_plus` / `hybrid_pro` / `hybrid_elite`. Source of truth: `supabase-billing.sql`.
- Payments are manual bKash requests approved by an admin at `/admin/payments`. **Currently disabled**: `isManualBillingEnabled()` in `src/lib/billing/config.ts` reads `ENABLE_MANUAL_BILLING === "true"`.
- The dummy subscribe flow is allowed outside production, or with `ALLOW_DUMMY_BILLING=true`.
- `getCurrentSubscription()` must always be fresh; do not cache it.

# Landing page (home page)

- The outer div uses `w-screen` + `style={{ marginLeft: "calc(50% - 50vw)" }}` to break out of the layout's `max-w-6xl px-6 mx-auto` main container, giving the hero full viewport width. Do not remove this.
- The robot hero image uses `mix-blend-screen` to blend into the black background, which makes the JPG's dark pixels transparent. Do not remove this.
- The image is fixed-width and centered (`left-1/2 -translate-x-1/2`), not full-width; the blend mode makes the side gaps invisible against the black background.

# Checks

There are no tests. Before finishing a change, run `npm run lint` and `npm run build`.

# What NOT to do

- Do not cache `getCurrentSubscription()`; it must be real-time
- Do not enable `cacheComponents: true` in next.config.js
- Do not use the `'use cache'` directive anywhere
- Do not rely on middleware for auth; call `requireUser` / `requireAdminUser`
- Do not add new direct Supabase queries in pages or components; go through `src/lib/`
- Do not remove `mix-blend-screen` or the `marginLeft` style from the home page
- Do not add `max-w` constraints to the hero image
