# Production launch and rollback (L-2)

Production is intelled.org (Vercel, `main`) with the Supabase project `pplpuevpgehsnwfbadof`. There is no staging (decision 2026-12-05).

## State at launch (2026-12-13)

- **Database:** all 28 migrations in `supabase/migrations/` applied; `npx supabase migration list --remote` shows local and remote in step.
- **Content:** Maths B, 40 topics on both papers: 2400 worksheets, 18000 questions (`content/maths-b/publish-log.json`). A dry run (`npm run content:publish -- maths-b --confirm pplpuevpgehsnwfbadof.supabase.co`) shows 0 new, 0 changed, 0 retired.
- **App:** the last deploy of `main` passed CI (lint, typecheck, unit, build, integration, e2e) and Vercel.
- **Legacy sets:** read-only archive since L-1; nothing deleted.
- **Access:** Easy sets free; Medium, Hard and Guided mode need an active paid plan (admins have everything).
- **Payments:** off (`ENABLE_MANUAL_BILLING` unset), so new students can't upgrade yet. Nothing consumes credits.

## Before telling students

1. A person signs in on production and runs through it. On a free account: catalogue → a topic → an Easy set → submit → results → retry, and Medium, Hard and Guided show as locked. On a paid or admin account: Guided mode and a Medium set. Include one question with a diagram, a Venn input and a math input. (Claude doesn't sign in to production; the same flows pass in e2e on every push.)
2. Home and pricing pages describe what is live (Edexcel IGCSE Maths B) and the free plan (Easy sets). ✅
3. Supabase backups: confirm the project's plan has daily backups (Dashboard → Database → Backups) and note the latest one's time here.
4. Switch payments on (`ENABLE_MANUAL_BILLING=true` in Vercel) if students should be able to upgrade at launch.

## Rolling back

Pick the smallest step that fixes the problem. Each is reversible.

### A bad question or topic
Content is never deleted: publishing retires what is no longer built (`active = false`), so past attempts stay valid.
1. Set the template's `status` back to `"draft"` (one template), or revert the topic's commit (whole topic).
2. Commit and push; let CI pass.
3. Dry run: `npm run content:publish -- maths-b --confirm pplpuevpgehsnwfbadof.supabase.co`; check that only the expected worksheets show as retired.
4. Apply with `--apply` and commit `publish-log.json`.
5. The catalogue cache lasts up to 5 minutes; the admin catalog refresh clears it at once.

To bring it back, approve the template again and publish: the same worksheets are made active again (same ids, same seeds).

### A bad app deploy
1. Vercel → Deployments → the last good deployment → **Instant Rollback**. Takes effect in seconds; no database change.
2. Then `git revert` the bad commit on `main` and push, so the next deploy doesn't bring it back.

### A bad migration
Migrations are forward-only; never edit an applied one.
1. Roll the app back first (above) if the new code depends on the migration.
2. Write a new migration that undoes the change (`npx supabase migration new revert_<name>`), test it with `npm run db:reset` and the integration tests, then `npx supabase db push --remote --dry-run` and push.
3. Data lost by a migration: restore from a Supabase backup (Dashboard → Database → Backups). A restore replaces the whole database, so attempts made since the backup are lost; use it only when the alternative is worse.

### Everything at once
Vercel rollback to the deployment before the problem, then fix forward on `main`. The legacy archive and all attempts stay in the database throughout.

## Who does what

- Claude: content rollbacks and publishes (dry run first), app reverts, migrations (dry run first).
- Owner: Vercel instant rollback, Supabase backup restores, production sign-in checks, payment settings.
