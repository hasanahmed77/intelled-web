---
name: new-subject
description: Set up a new subject (e.g. Physics 4PH1) for content production — config, source list, fetch, extract and topic list — before any topic is analysed. Use when the owner asks to add a subject.
---

# Add a subject

**Output:** `content/<subject>/topics.json` and `content/<subject>/sources.json`, sources fetched and extracted, `npm run content:status -- <subject>` listing every topic.

## Steps

1. **Pick the id**: lower-case with hyphens (e.g. `physics`). Check `docs/backlog.md` (E15) for decisions already made about the subject (e.g. Physics needs diagram work and a decision on marking "explain" answers).
2. **Source list.** `content/<subject>/sources.json` in the format of `content/maths-b/sources.json`: the specification, sample assessments, then question papers (`qp`), mark schemes (`ms`) and examiner reports (`er`) for the recent sittings, with `series` (YYYY-MM) and `paper` (P1, P2, P1R…). Paths like `2026-11/p1_qp.pdf`. The schema test in `src/features/content/sources.test.ts` must pass (add the new file to it).
3. **Fetch and extract.** `npm run sources:fetch -- <subject> --dry-run`, then without `--dry-run`, then `npm run sources:extract -- <subject>`. Files stay in the git-ignored `sources/`; never commit or serve them.
4. **Topic list.** `content/<subject>/topics.json` in the format of the Maths B one: papers (duration, marks, `questionsPerWorksheet`), `worksheetsPerDifficulty`, the specification's sections and points (refs and titles from `specification.txt`), and topics, each with `specRefs` and the `papers` it's examined on. Every spec point belongs to exactly one topic. It's validated by `subjectTopicsSchema` (`src/features/content/topics.ts`); add a test like `src/features/content/topics.test.ts`.
5. **Check:** `npm run content:status -- <subject>` lists every paper/topic as `not started`; `npm test` passes.

## Done when

- The subject's topics and sources are committed and valid, sources are fetched and extracted, and status lists every topic.

**Person checkpoint:** the owner confirms the topic split (which spec points go together) before the first `analyze-topic`.

**Then, in this order:**
1. `analyze-topic` for **every** topic first (independent topics can run in parallel sessions).
2. `npm run content:gaps -- <subject>`: the answer types the patterns use and every need they flag. Turn each missing answer type, diagram or input into a backlog story and build it (marking engine tests, ≥ 95% coverage) before writing templates for the topics that need it. Maths B found these gaps topic by topic, which left drawing questions as workarounds (M-9); don't repeat that.
3. Per topic: `author-topic` → `review-topic` (`content:stress`, `content:approve`) → `content:pipeline`.
4. Release: full suite, then production `content:publish` in one batch (appends to `publish-log.json`; commit it).
