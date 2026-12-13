---
name: author-topic
description: Write the question templates for one topic on one paper from its pattern catalogue, until content checks are clean (step 2 of making a topic's questions). Use after analyze-topic, e.g. "write the templates for simultaneous equations paper 1".
---

# Author a topic's templates

**Input:** `content/<subject>/analysis/patterns/<topic>.md` (from `analyze-topic`), a paper number.
**Output:** draft templates in `content/<subject>/templates/p<paper>/<topic>/`, shared helpers in `content/<subject>/lib/`, all passing `content:check`.

Read first: `CLAUDE.md` (Writing templates, Venn answers, marking engine), `src/features/content/template.ts` (`defineTemplate`), and the Sets templates in `content/maths-b/templates/p1/sets/` and `p2/sets/` as worked examples.

## Steps

1. **Plan coverage.** One template per pattern (split a pattern if Easy and Hard are really different questions). Every pattern that appears on this paper is covered, at all three difficulties between them, and the templates' `specRefs` together cover every spec point of the topic. Paper 2 questions are longer and multi-part; Paper 1 shorter. Check `questionsPerWorksheet` in `topics.json`.
2. **Starter per template.** `npm run content:new -- <subject> template <paper> <topic> <name> "<pattern id>: <what it asks>"`. Keep only the spec refs the template tests.
3. **Write `pick` and `build`.**
   - `pick(rng, difficulty)`: choose numbers with the seeded rng only (same seed → same question). `accept` rejects degenerate cases (trivial answers, ugly values, answers that don't need the method).
   - `build`: stem and parts in plain text with inline LaTeX `\( … \)` only (no display maths, no HTML). Every symbol used is defined; no leftover information.
   - **Marks match Pearson's mark scheme.** If Pearson gives a method mark, add a working box and use the `final` rule with `method`. Use `ft` for "ft their …" marks. Every `markScheme` line describes how we actually mark.
   - `commonErrors` for the examiner-report mistakes, each with feedback that only fires for that mistake.
   - `explanation` teaches the method and reaches the same answer as the answer box.
   - Put shared logic (number properties, wording, diagram helpers) in `content/<subject>/lib/` with unit tests next to it.
4. **Iterate until clean:**
   - `npm run content:sample -- <template file> <easy|medium|hard> [seed] [count]`: read the questions and answers yourself.
   - `npm run content:check -- <subject>`: 0 errors and 0 warnings (generation, self-marking, LaTeX, variety, copying against past papers).
   - `npm run content:stress -- <subject> <topic>`: 300 seeds per difficulty, no failing seed and at least 5 distinct questions (content:check samples only a few seeds).
   - `npm run content:build -- <subject> <paper> <topic> --include-drafts`: every difficulty builds `worksheetsPerDifficulty` worksheets with no repeated question.
   - `npm test` for any new lib code.
5. **Leave them as `status: "draft"`.** Approval is a separate review step.

## Rules

- New templates always start as drafts. Never approve your own template in this step.
- Template ids are stable: never reuse or rename one after it's published.
- If the marking engine can't mark a pattern properly, stop and add a backlog story; don't fake it with a weaker answer type.

## Done when

- content:check is clean, the topic builds with drafts included, and `npm run content:status -- <subject>` shows the paper/topic at `drafts` with no missing difficulties.

**Person checkpoint:** none here. Next: `review-topic`.
