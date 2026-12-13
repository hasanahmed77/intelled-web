---
name: review-topic
description: Review a topic's draft templates against the content checklist, fix problems, approve the ones that pass and log every decision (step 3 of making a topic's questions). Use after author-topic, e.g. "review the simultaneous equations templates".
---

# Review and approve a topic's templates

Approval is delegated to Claude (owner decision, 2026-12-07). The owner can still review or reject at `/admin/review`.

**Input:** draft templates for one paper/topic.
**Output:** each template either `status: "approved"` or left as a draft with reasons; one entry per decision in `content/<subject>/review-log.json`.

## Steps

1. **Automated checks first** (must already pass): `npm run content:check -- <subject>` (0 errors, 0 warnings), `npm run content:stress -- <subject> <topic>` (300 seeds per difficulty: no failing seed, at least 5 distinct questions), `npm run content:build -- <subject> <paper> <topic> --include-drafts`, `npm test`.
2. **Read samples.** At least 5 per difficulty per template, from two seed ranges: `npm run content:sample -- <file> easy 10 5`, then seed 20, and the same for medium and hard.
3. **Check every item in `docs/content-review.md`**: correct maths, Pearson style without copying, clear and unambiguous, fair difficulty steps, sensible numbers, marks matching the mark scheme (working boxes, ft), helpful feedback that fires only for its mistake, fits the syllabus.
4. **Fix what fails**, then re-run step 1 and re-read samples. Typical problems seen on Sets: two parts asking for the same thing in different notation; Hard identical to Medium; ambiguous "and/or" in explanations (bracket them); easy cases that are nearly always the same answer; plurals ("1 members").
5. **Approve** templates only if every checklist item passes, with `npm run content:approve -- <subject> <notes.json>`. The notes file is `{ "base": "Reviewed against docs/content-review.md: content:check 0/0, stress 300 seeds, build and tests pass; read N samples per difficulty (seeds …). ", "notes": { "<template id>": "<what was checked for it>. Fixed in review: <changes>." } }` (keep it in the scratchpad, not the repo). The command re-runs the stress check, refuses anything that isn't a draft, and writes nothing unless every listed template passes; then it sets `status: "approved"` and appends one entry per template to `content/<subject>/review-log.json` (reviewer `claude`).
   A template that fails any item stays a draft, with a log entry saying why (`/admin/review` or by hand).
6. **Approved-only build:** `npm run content:build -- <subject> <paper> <topic>` (without `--include-drafts`) must build every difficulty.

## Done when

- Every template for the paper/topic is approved (or a draft with a logged reason), and `npm run content:status -- <subject>` shows the paper/topic at `approved`.

**Person checkpoint:** none required. Next: `npm run content:pipeline -- <subject> <paper> <topic>` (local publish and e2e spot check), then the owner's go-ahead for production: `content:publish` with `--confirm <host>`, which also appends to `content/<subject>/publish-log.json` (commit it).
