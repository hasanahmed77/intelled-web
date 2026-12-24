# intellED

Practice-problem app for O Level students. Worksheets are generated from reviewed templates, published to the `practice_*` tables and marked on the server by the marking engine. Pages: `/practice` (catalogue) → topic → worksheet → `/practice/attempts/[id]` (results). Legacy sets (AI and curated, `worksheets` / `worksheet_attempts`) are a read-only archive since L-1: `/practice/[id]` shows them, the profile lists them under Archived sets, and nothing can create, submit or delete them.

**AI only for written answers.** AI practice was removed; the one exception (owner decision 2026-12-14, backlog M-12) is marking `written` ("explain") answers: the marking engine's rules read each mark-scheme point first, then OpenAI checks every point they didn't turn down, including those they call met (M-25, owner decision 2026-12-23: matching words gave marks to wrong answers); without a second opinion (limit reached, no key, an error) the rules' decision stands. It's called from `src/features/written-marking/` only (CI fails on `openai` anywhere else in `src/`). Cost limits (`written-marking/limits.ts`): free 5 and paid 40 calls a day per student, 15 per 10 minutes, a global daily budget (`WRITTEN_AI_DAILY_BUDGET`, 0 = off), at most 6 boxes per submission; the counters fail closed (no call if they can't be read). Spam (repeated words, keyboard mashing, very short answers) never gets a second opinion (`looksLikeAnAnswer`). Before changing the model or `SYSTEM_PROMPT`, run `npm run marking:eval` (real calls, needs the key). No AI generation, and no AI for any other answer type. Old `source = "ai"` worksheets remain in the database: viewable, never submittable.

The project is mid-restructure (Pearson Edexcel IGCSE, Maths B first). The plan, stories and sprint order are in `docs/backlog.md`; check it before starting work. See README.md for routes, env vars and scripts.

**Maths only for now** (owner decision 2026-12-25): `HIDDEN_SUBJECTS` in `src/features/worksheets/hidden-subjects.ts` hides every other subject (catalogue, topic pages, worksheets, submissions, results). Their questions and attempts stay in the database; take a subject off the list to bring it back. Shown: Mathematics B, Further Pure, A Level Maths. None has written answers, so nothing shown calls the AI.

# Stack

- **Frontend:** Next.js 16 (App Router), React 18, TypeScript, Tailwind CSS, MathJax, MathLive (math answer input)
- **Backend:** Next.js Server Actions (`src/features/*/actions.ts`)
- **Database/Auth:** Supabase (PostgreSQL + Row-Level Security + Supabase Auth, email/password and Google)
- **Validation:** Zod
- **Other:** Cloudflare Turnstile (captcha, required whenever `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is set), Resend (payment emails)
- **Tests:** Vitest (unit), Playwright (e2e against local Supabase)

# Project structure

```
middleware.ts               Refreshes the Supabase session only; does not block access
src/app/                    Routes only: thin pages that call features
src/features/admin/         Admin actions (refresh catalog and plan caches)
src/features/auth/          requireUser / requireAdminUser, auth forms, captcha
src/features/billing/       Plans, subscriptions, credits, manual bKash payments
src/features/content/       Topic lists and the question template format (defineTemplate, generateQuestion)
src/features/gamification/  XP, levels, badges, challenges, streaks, leaderboard
src/features/marking/       Marking engine: answer types, part marking, feedback (pure, no DB)
src/features/notifications/ In-app notifications and payment emails
src/features/practice/      Legacy sets archive (read-only since L-1): archived-set page and read queries
src/features/worksheets/    Worksheet flow on the practice_* tables: catalogue, answer inputs, submit + server marking, results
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

- New code goes in the feature it belongs to: `actions.ts` (server actions), `data.ts` (queries), `types.ts`, `components/`. Code used by several features goes in `src/shared/`.
- `src/app/` pages import from features; features never import from `src/app/`.

# Key conventions

- DB-facing code lives in feature `data.ts` files. Pages and actions call these helpers, not Supabase directly. Existing exceptions: `src/features/profile/actions.ts` and `src/shared/layout/navbar.tsx` query tables directly, and the auth forms call `supabase.auth`. Don't add more.
- **Auth is enforced per page/action, not by middleware.** The root layout's navbar refreshes itself when the browser's signed-in user differs from the one it was rendered for (client-side sign-in/out). Protected pages call `requireUser("/path")`; admin pages call `requireAdminUser`. Every new protected page or server action must do the same. Admins are the emails in `ADMIN_EMAILS`; `requireAdminUser` also confirms with the Auth server (session not revoked, email confirmed), and middleware turns away non-admins from `/admin` as an extra fence.
- **Set sizes:** a set has however many questions its bank variant has.
- **Plan access (E14, owner decision 2026-12-13):** Easy sets are free; Medium and Hard sets and Guided mode need full access (admins have everything). One rule in `src/features/billing/plan-access.ts` (pure) and `access.ts` (`canPractisePaidSets`, reads the subscription fresh). Enforced on the server: the worksheet page shows a lock and `submitWorksheetAction` refuses; free students get no guided-path messages or badges.
- **Credits:** none. The credit code was removed in E14 (nothing had consumed credits since L-1); the old `usage_counters` columns stay in the database, unused. If limits ever come back, take one before doing work and refund it if the work fails.
- **Attempts:** worksheets allow retries: `submitWorksheetAction` marks on the server, inserts the attempt, then `redirect`s to `/practice/attempts/[id]`. Keep results out of the worksheet's own route: Next 16 left navigation from a page into its nested child route uncommitted.
- **Client navigation:** keep Next at 16.3 or later. Before that, a link click that discarded an in-flight server action or refresh (the navbar runs both on page load and after sign-in) could leave the new page uncommitted: the URL changed but `<main>` stayed empty or on its `loading.tsx`. To change the URL in place without a fetch (e.g. `ModeTabs`), call `window.history.replaceState(null, "", url)`. Passing `window.history.state` hides the change from the router, and its next commit writes the old URL back.
- **Marking engine** (`src/features/marking/`; used by the worksheet flow via `src/features/worksheets/marking.ts`): `checkAnswer(spec, input)` for one box, `markPart`/`markQuestion` for marks. Answer types: number (exact/dp/sf/range, units, standard form; `form: "prime-factors"` or `"plain"`; physics quantities (M-17, `units.ts`): `unit: { accept, required?, box? }` converts SI prefixes and K ↔ °C (25 kJ = 25 000 J; also mol, dm³ with the deci prefix, and atm, never converted to Pa; IAL Physics: F, Wb, rad (its own unit: rad s⁻¹ is not s⁻¹) and pc), `pot` takes one mark off a power-of-ten slip under `all`/`each`/`final`, `ratio` takes 0.25 or 25%, `toOne` takes 1.8 or 1.8 : 1, `alternatives` for g = 9.8/9.81/10), unit ("give the unit": any accepted unit, any prefix unless `prefixes: false`), choice (M-13: pick one option by id; options shuffled by seed in `generateQuestion` unless `fixedOrder`; ids reach the browser, so use the option's own words; a wrong option's `feedback` is shown), tick-table / select / match / order (M-14, `answers/tables.ts`: marked item by item; tick-table `mode: "one"` gives a row with two ticks 0; select scores right ticks − wrong ticks; match's right column and the stages are shuffled; dropdown text is plain, no LaTeX), gaps (M-15: text with `[[id]]` gaps, each picking from a named word list; a dropdown per gap), formula (M-16: "state the formula linking …" in words or symbols, any rearrangement, checked by sampling against `value`; units in place of quantities are refused; `alternatives` for "× 100"), exact (fractions, surds, π; simplest-form rules, `decimalOk` to also accept an equal terminating decimal (Pearson's "oe"), used by `solutionSpec`; `form: "a+b√c"` or `"a+√b"`), expression (equivalence by seeded sampling; expanded/factorised/simplified/prime-factors; reads `\sin 2x`, `\cos^2 x`, `\ln x`, `\log_a`, and `e` is Euler's number unless listed as a variable; `variables: []` marks a constant by value; `plusConstant` for indefinite integrals), equation (`integerCoefficients` for "integer coefficients"), inequality, set, tuple, matrix, text, irrational (any exact irrational in a range), chemistry (M-21, M-22, `answers/chemistry.ts`: `chem-formula` (exact or `composition`; ions with the charge in any usual style, SO4 2- or SO₄²⁻; radicals Cl•, Cl. or Cl*, or a dot first, •CH3; in a spec a charge stuck to the formula is ±1, so write larger ones apart), `chem-equation` (a typed equation marked as items under `regions`: `formulae`, `balance` given the right formulae (multiples and fractions allowed unless `wholeNumbers`; `exactCoefficients` for an equation of exactly one mole), `equation` (both), `states`; ionic and half-equations with e-; `reversible`), `word-equation` (reactants and products as two items), `electron-config` (2.8.1, or `orbitals`)), layout (M-26, `answers/layout.ts`, 4AC1: ledger accounts, journals, cash books, statements; student rows matched to entries in any order within a section, details and amount together; own figures from the student's own entries, sections or earlier boxes, only on the side they come out on unless `signed`; an item on both sides or entered twice earns nothing; names in `answers/labels.ts`, old terms refused; rule `layout`; build with `content/accounting/lib/layouts.ts`), written ("explain" answers: mark-scheme points with accepted/rejected phrasings; the rules say met / not met / unsure / unmatched (a genuine answer with none of the point's words), and every point but not-met gets a second opinion (`pointsToCheck`), passed in as `judgements`, which overrules the rules; without one, met stands, unmatched is not met and unsure "couldn't be checked"; a full match that may say the opposite of the point's text, e.g. "shorter" for "longer", is unsure too (`answers/opposites.ts`)). Mark rules: `all`, `each`, `points` (written: 1 per point met, capped), `regions` (any box marked item by item: Venn regions, tick-table rows, select ticks, links, stages, gaps; full marks for all, else the first `partial` step met; a mark per item is partial steps n−1 → n−1 … 1 → 1), `count`, `final` (correct final answer = full marks, else method marks capped below full; `final` may list several boxes, e.g. minutes and seconds, all needed). Keep it pure (no DB, no React); coverage must stay ≥ 95% (enforced in CI).
- **Question templates** (`src/features/content/template.ts`): `defineTemplate({ pick, build, ... })` with a seeded RNG, so the same seed gives the same question. `generateQuestion` validates every question: schema, mark rules, specs parse, each box's own answer marks correct, each common error marks wrong. A failing check throws `ContentError` with the reasons.
- **Content pipeline:** templates live in `content/<subject>/templates/**` (one `export default defineTemplate(...)` per file). `buildTopicWorksheets` makes `worksheetsPerDifficulty` worksheets per paper/topic/difficulty with the paper's `questionsPerWorksheet` (both in `content/<subject>/topics.json`), deterministic, no repeated question in a topic, approved templates only. `npm run content:publish` writes them to the `practice_*` tables.
- **Practice tables** (`practice_subjects/papers/topics/worksheets/questions/answer_keys/attempts`): written only by the publish script and server actions (service role). `practice_questions.content` is student-visible; answers, rules, mark schemes and explanations are only in `practice_answer_keys` (no student or visitor access). Never put answers in `content`. Attempts are inserted by the server after marking, never by the client. Retire (`active = false`), never delete. Published questions never change: when a question's content changes, publish retires the old row and inserts a new one at the same position (`<worksheet>-qNN-<hash>`); attempts keep pointing at the questions they were marked on, and the results page shows those (`fetchAttemptQuestions`).
- **Writing templates:** one file per pattern in `content/<subject>/templates/p<paper>/<topic>/`, shared helpers in `content/<subject>/lib/`. New templates start `status: "draft"`. Approval is delegated to Claude (owner decision, 2026-12-07): review every template against the checklist in `docs/content-review.md` before approving, log the decision with reasons in `content/<subject>/review-log.json` (reviewer `claude`), and never approve a template that fails any item. The owner can still review or reject at `/admin/review`. Question text is plain text with inline LaTeX and newlines for line breaks (no HTML). Every mark-scheme line must describe how we actually mark: if Pearson gives a method mark, add a working box for it (`final` rule with `method`). Use `ft` for "ft their …" marks. Check with `content:check`, `content:stress`, `content:sample`, `content:build`; approve with `content:approve`.
- **Venn answers** (`type: "venn"`): regions keyed by membership (`A`, `AB`, `ABC`, `none`); a blank element region is empty, a blank count region is wrong (not 0). Mark with the `regions` rule (partial marks by number of correct regions). Draw with `renderVenn` (`src/features/content/diagrams/venn.ts`).
- **Making a topic (E16):** follow the project skills in order: `analyze-topic` (pattern catalogue) → `author-topic` (draft templates, `content:check` clean) → `review-topic` (checklist, approve, log) → `npm run content:pipeline -- <subject> <paper> <topic>` (local publish + e2e spot check) → production `content:publish` only with the owner's go-ahead (it appends to `content/<subject>/publish-log.json`; commit it). `new-subject` sets up a subject: analyse every topic first, then `content:gaps`, and build missing answer types before writing templates. Use `content:new` for starter files and `content:status` to see where every topic is. Update the skills when a topic teaches us something.
- **Pattern catalogues** (`content/<subject>/analysis/patterns/<topic>.md`): question patterns from past papers, in our own words. Read the topic's catalogue before writing its templates. Don't copy past-paper questions; `content:check` flags long shared wording.
- **Guided path** (new worksheets, `src/features/worksheets/progression.ts`): worked out from the student's attempts each time (no stored state). Rules in `RULES`: start Easy; up after 3 in a row at 75%+ (Hard: 80%+ = mastered); down after 2 in a row under 40%; only first tries count until every worksheet at the level is tried. Change the rules there and in backlog G-1 together.
- **Legacy archive (L-1):** `worksheets`, `worksheet_attempts`, `worksheet_answer_keys`, `static_question_sets`, `user_static_topic_progress`, `user_topic_mastery` are read-only for students (no insert/update/delete grants or policies); the plan-limit trigger that deleted old sets is gone. Keep it that way: archived, never deleted. Old attempts still count in stats via `scored_attempts`.
- **Rate limiting** (`await assertRateLimit(...)`, `src/shared/lib/rate-limit.ts`): fixed-window counters in Postgres (`rate_limits` table, `hit_rate_limit()` function, service role only), shared by every server instance. If the counter can't be reached the hit is allowed and logged, so a limiter problem never blocks a submission.
- Mathematical notation: inline LaTeX only `\( ... \)`, never block/display LaTeX.
- **Gamification (G-2):** XP, levels, streaks, set/score/streak/level badges, weekly challenges, `leaderboard_stats` and `user_learning_stats` come from triggers on both `worksheet_attempts` (legacy) and `practice_attempts`, through `apply_attempt_gamification`. Counts and averages read the `scored_attempts` view: legacy attempts plus only the FIRST try of each worksheet (score = floor of the percentage). A worksheet retry earns XP only for improvement over the best earlier try and no score badges; every attempt counts for the streak. Guided-path badges (`moving_up`, `topic_master`) are awarded in `submitWorksheetAction` (`guidedPathBadges`). Daily goal (GM-3): `profiles.daily_goal_xp` (15/30/50/80) and `daily_xp` (per UTC day), kept by the practice attempt trigger, which also stores `practice_attempts.xp_awarded` for the results page (GM-4). Crowns (GM-5) come from the guided level (`crowns.ts`). Notifications compare fresh `fetchGamificationSnapshot`s from before and after the insert (not the request-cached `fetchProfile`/`fetchUserBadges`).
- A lot of logic is in Postgres triggers and functions: stats (`user_learning_stats`, `user_topic_mastery`, `leaderboard_stats`, `user_notification_counters`), credit counting, and deleting old sets beyond the plan's limit. Check the migrations before re-implementing any of these in TypeScript. Triggers that rebuild per-user rows must skip users that no longer exist (`public.user_exists`), or deleting a user fails.
- **No direct writes from the browser** (since 2026-12-20): `anon` and `authenticated` have no insert/update/delete on any public table (also by default for new tables), and security-definer helpers are service-role only. Every write goes through a server action or data helper with the service role; new tables only grant `select` with a read-own policy. Don't add client write policies.
- DB changes: always a new file via `npx supabase migration new <name>`. Never edit an existing migration. Verify with `npm run db:reset`.

# Caching

- `listActivePlans()`: `unstable_cache`, 1 hr, tag `billing-plans`.
- Leaderboard: `unstable_cache`, 5 min, tag `leaderboard`; revalidated after each submission.
- Worksheet catalogue (`fetchCatalogue`): `unstable_cache`, 5 min, tag `practice-catalogue` (public data, read with the anon client). After `content:publish` it can be up to 5 minutes stale; the admin catalog refresh revalidates it.
- `getUser` / `requireUser` (`src/features/auth/server.ts`): `getClaims()` (verifies the JWT locally with the cached JWKS, no Auth round trip), deduped per request with React `cache()`. A session revoked elsewhere stays valid until its access token expires (1 hr).
- Admins can refresh the catalog and plan caches via `src/features/admin/actions.ts`.
- `fetchProfile`, `fetchUserLearningStats`, `fetchUserBadges`, `fetchCurrentChallengeProgress` use React `cache()` (per-request dedupe only).
- Do NOT use the `'use cache'` directive or enable `cacheComponents: true` in next.config.js. It turns on full dynamicIO mode and requires Suspense around every uncached DB call, which is too invasive for this project.

# Billing

- Free plan: every Easy set (see Plan access above).
- One plan on sale: Full access (`curated_essential`), 199 BDT paid once, no end date (owner decision 2026-12-25; `interval = 'once'`, so `planEnd` gives `period_end` null). A student who has it can't pay again. Before that it was 299 BDT a month; anyone whose month was still running kept it for good. Focus, Scholar, and the AI-only and hybrid plans are retired (`active = false`), never sold again (`PAID_PLAN_IDS` still recognises Focus and Scholar).
- Payments are manual bKash requests approved by an admin at `/admin/payments`. **Enabled in production**; `isManualBillingEnabled()` in `src/features/billing/config.ts` reads `ENABLE_MANUAL_BILLING === "true"`.
- **Promoter codes** (owner decision 2026-12-22): `/admin/promoters` adds promoters, shows what each is owed and records payouts (it never sends money). A link (`/?ref=CODE`, any page) sets the `ref` cookie for 30 days (`ReferralCapture`), or the student types the code at checkout. ৳50 off (so ৳149); `priceForStudent` works out the price on the server, for the page and again on submit. The promoter earns 20% of what the student pays (once, since the plan is paid once), added by the `manual_payment_approved_commission` trigger, so don't compute commission in TypeScript. Defaults are columns on `promoters`. Turning a code off stops new students only. Each bKash QR has its amount locked inside, so `paymentQr` (`payment-qr.ts`) shows one only for its exact price; a new price needs a new QR from the owner. `promoters`, `promoter_commissions`, `promoter_payouts` and the `promoter_balances` view are service-role only.
- The dummy subscribe flow is allowed outside production, or with `ALLOW_DUMMY_BILLING=true`.
- `getCurrentSubscription()` must always be fresh; do not cache it.

# Landing page (home page)

- The outer div uses `w-screen` + `style={{ marginLeft: "calc(50% - 50vw)" }}` to break out of the layout's `max-w-6xl px-6 mx-auto` main container, giving the hero full viewport width. Do not remove this.
- The robot hero image uses `mix-blend-screen` to blend into the black background, which makes the JPG's dark pixels transparent. Do not remove this.
- The image is fixed-width and centered (`left-1/2 -translate-x-1/2`), not full-width; the blend mode makes the side gaps invisible against the black background.

# Checks

Before finishing a change: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`. For content, also `npm run content:check -- maths-b`. For anything touching pages, auth, practice or the database, also `npm run db:start`, then `npm run test:integration` and `npm run test:e2e`.

- Local Supabase runs on ports 553xx (another project on this machine uses 543xx). `db:start` starts only db, auth, API and mail.
- After any `npm install`/`npm uninstall`, run `npm run lock:refresh` (needs Docker). It rewrites `package-lock.json` with CI's npm version; a lockfile from a different local npm made CI fail at `npm ci` before.
- Unit tests sit next to the code as `*.test.ts`. E2E tests are in `tests/e2e/` and create a fresh test user per run via the service role (local only; helpers refuse non-local URLs).

# What NOT to do

- Do not cache `getCurrentSubscription()`; it must be real-time
- Do not enable `cacheComponents: true` in next.config.js
- Do not use the `'use cache'` directive anywhere
- Do not add AI/LLM calls to the app outside `src/features/written-marking/` (written-answer marking only)
- Do not rely on middleware for auth; call `requireUser` / `requireAdminUser`
- Do not add new direct Supabase queries in pages or components; go through feature `data.ts` files
- Do not remove `mix-blend-screen` or the `marginLeft` style from the home page
- Do not add `max-w` constraints to the hero image
