---
name: analyze-topic
description: Write the pattern catalogue for one syllabus topic from the past papers, mark schemes and examiner reports (step 1 of making a topic's questions). Use when starting a new topic, e.g. "analyse simultaneous equations" or "start the next topic".
---

# Analyse a topic → pattern catalogue

**Input:** a subject and topic id from `content/<subject>/topics.json` (e.g. `maths-b`, `simultaneous-equations`).
**Output:** `content/<subject>/analysis/patterns/<topic>.md`, in the same format as `content/maths-b/analysis/patterns/sets.md` (the reference example; read it first).

## Steps

1. **Sources ready.** `npm run sources:fetch -- <subject>` (skips files already there), then `npm run sources:extract -- <subject>` (text next to each PDF). Add `--pages` when the topic has diagrams, then look at the page images under `sources/<subject>/<series>/<file>-pages/`.
2. **Starter file.** `npm run content:new -- <subject> topic <topic>`. It fills in the title, spec points and headings. Never overwrite an existing catalogue; extend it.
3. **Spec points.** Read the topic's spec points in `sources/<subject>/pearson/specification.txt`, including the guidance column (what's in and out).
4. **Find every question** on the topic in every fetched sitting, both papers (and R/resit papers). Search the `_qp.txt` files for the topic's key words and notation, then read the whole question. Fill in the "Where … appears" table: sitting, paper, question, marks, patterns. List sittings with none under "Not found".
5. **Group into patterns** (id = the starter's letters + number, e.g. SE1, SE2). For each pattern:
   - **Setup** and **Asked**: in our own words, describing the structure, never the past-paper text or numbers.
   - **Marks**: from the `_ms.txt` mark scheme: B/M/A marks, what earns each method mark, `ft` (follow-through), `cao`, `isw`, accepted forms.
   - **Answer type**: one of the marking engine's types (number, exact, expression, equation, inequality, set, tuple, matrix, text, venn). Name engine types in backticks (`content:gaps` counts them). If none fits, write "needed:" and what's missing (e.g. "needed: a balanced chemical equation type"), so `content:gaps` lists it.
   - **Common mistakes**: from the `_er.txt` examiner reports, as specific as they are.
   - **Difficulty**: what makes Easy, Medium and Hard versions differ.
6. **What this means for the build**: new answer types, mark rules, diagrams or inputs the patterns need, and typical marks per paper. Write "needed" for anything the app can't do yet, so `npm run content:gaps -- <subject>` picks it up; it becomes a story in `docs/backlog.md` before templates are written.
7. **Spec coverage** table: every spec point maps to at least one pattern. If a point never appears in a paper, write one pattern for it from the specification and say so.

## Rules

- Never copy past-paper wording, numbers or diagrams into the catalogue or into templates. Pearson's material stays in the git-ignored `sources/`.
- References (sitting, question number) are for our review only and are never shown to students.
- Write plain, specific English: what a student sees and does.

## Done when

- Every fetched sitting is in the table or under "Not found".
- Every spec point of the topic is covered.
- `npm run content:status -- <subject>` shows the topic at stage `patterns`.

**Person checkpoint:** none required; the owner can read the catalogue. Next: `author-topic`.
