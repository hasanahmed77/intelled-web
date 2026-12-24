# intellED restructure: product backlog

**Product goal:** O Level students practise Pearson Edexcel IGCSE subjects topic by topic, on worksheets that look and mark like real papers, with feedback that tells them exactly what went wrong. No AI at runtime.

**First release:** Maths B (4MB1) Paper 1 and Paper 2, live on staging, with a pilot topic in each paper.

Last updated: 2026-12-02

---

## How we work

- **Sprints:** one week each. Each sprint has one goal, a fixed set of stories pulled from the top of the backlog, and ends with a demo on staging plus a short review of this file.
- **Branch:** all work on `main` (decided 2026-12-05: there are no users yet). Production doubles as staging until there are users. Push only when CI-equivalent checks pass locally; CI must be green after each push.
- **Priority:** P0 = needed for the first release · P1 = needed before production launch · P2 = later.
- **Size:** S (≤ half a day) · M (1–2 days) · L (3+ days, split before starting).

### Definition of Done (every story)

1. Acceptance criteria met.
2. Tests written at the right level (see below) and passing.
3. `npm run lint`, `npm run typecheck`, `npm run test` and `npm run build` pass in CI.
4. Docs updated if behaviour or setup changed (README, CLAUDE.md, this file).
5. Committed to `main` and CI green.

### Test levels

| Level | Tool | What it covers |
|---|---|---|
| Unit | Vitest | Marking engine, template output, validators, pure helpers |
| Content | Vitest + scripts | Every template: schema, spec refs, answers recomputed, wrong answers marked wrong, no near-copies of past papers |
| Integration | Vitest + local Supabase (`supabase start`) | Migrations apply cleanly, RLS (students can't read answer keys), publish script is repeatable |
| End-to-end | Playwright | Real user flows in a browser: sign in, pick worksheet, answer, see results |

Each sprint below lists the tests that must pass before it closes.

---

## Epics

| ID | Epic | Priority |
|---|---|---|
| E1 | Engineering foundation (tests, CI, migrations) | P0 |
| E2 | Codebase restructure | P0 |
| E3 | Remove AI practice | P0 |
| E4 | Source material and syllabus | P0 |
| E5 | Marking engine | P0 |
| E6 | Content format and tooling | P0 |
| E7 | New data model | P0 |
| E8 | Student practice flow | P0 |
| E9 | Content review tool | P0 |
| E10 | Pilot content | P0 |
| E11 | Progress, mastery and gamification | P1 |
| E12 | Existing users and launch | P1 |
| E13 | Full Maths B content | P1 |
| E14 | Billing simplification | P2 |
| E15 | Further subjects (Physics, Chemistry, Biology, then A Level) | P2 |
| E16 | Content production automation | P0 |
| E17 | Engagement and gamification (Duolingo-style) | P1 |

---

## Backlog (ordered, highest first)

### E1 Engineering foundation

**F-1 · Test and CI setup** · P0 · M
As a developer, I want automated checks on every PR, so that changes can't silently break the app.
- Vitest and Playwright installed and configured; `test`, `test:e2e`, `typecheck` scripts.
- GitHub Actions runs lint, typecheck, unit tests and build on every PR.
- `tsconfig.tsbuildinfo` removed from git and ignored; package renamed from `worksheet-generator` to `intelled`.

**F-2 · Smoke tests for the current app** · P0 · M
As a developer, I want end-to-end tests of today's main pages before moving code, so that the restructure can be proven not to break anything.
- Playwright smoke tests: landing, sign in, `/practice`, solve and submit a curated set, `/profile`, `/leaderboard`, `/pricing`.
- Runs against a local Supabase with seed data.

**F-3 · Supabase migrations baseline** · P0 · L (split: baseline / seed)
As a developer, I want one ordered migration history, so that any database can be rebuilt from scratch.
- Supabase CLI set up; the 22 root `supabase-*.sql` files consolidated into `supabase/migrations/` in a working order.
- `supabase db reset` builds a working local database; seed file for test users.
- Root SQL files deleted; README updated.

### E2 Codebase restructure

**R-1 · Feature-based folder layout** · P0 · L (split per feature)
As a developer, I want code grouped by feature, so that I can find and change one area without touching others.
Target layout:
```
src/
  app/                  routes only: thin pages that call features
  features/
    auth/               forms, requireUser, admin check
    practice/           catalogue, worksheet pages, solve form, results
    marking/            pure marking engine (no DB, no React)
    content/            template types, defineTemplate, generators
    progress/           mastery, difficulty, stats
    gamification/       XP, levels, badges, streaks, leaderboard
    notifications/
    billing/
    profile/
  shared/
    ui/                 generic components (loading bar, math text, confetti…)
    supabase/           clients
    lib/                small utilities, rate limit
content/                templates and topic lists (per subject)
scripts/                content:check, content:publish
supabase/migrations/
tests/e2e/
```
- Moves only, no behaviour change. F-2 smoke tests pass before and after.

**R-2 · One way to reach the database** · P0 · M
As a developer, I want all queries inside feature `queries`/`actions` files, so that data access is easy to audit.
- Direct queries in `navbar-client.tsx` and `app/actions/profile.ts` moved into their features.
- Large files split: `billing/data.ts` (927 lines), `profile-dashboard.tsx` (763), `navbar-client.tsx` (601).

**R-3 · Persistent rate limiting** · P1 · S · ✅ done 2026-12-07
As the owner, I want rate limits that hold across server instances, so that they actually limit abuse.
- Counter stored in Postgres (or Upstash), replacing the in-memory map.

### E3 Remove AI practice

**A-1 · Delete AI practice** · P0 · M
As the owner, I want all AI generation and grading removed, so that the product has no runtime AI cost or unpredictability.
- Deleted: `lib/openai.ts`, generator, `/ai-practice` routes and form, AI generate action, OpenAI fallback in grading, `OPENAI_*` env vars, Bengali language option.
- Test: build passes; a CI check fails if `openai` appears in `src/`.

### E4 Source material and syllabus

**S-1 · Download Maths B source pack** · P0 · S
As the content author, I want the latest papers, mark schemes and examiner reports locally, so that questions can follow the real style.
- Into git-ignored `sources/maths-b/`: specification, sample assessments, May 2026 / Nov 2025 / May 2025 / Nov 2024 P1, P1R, P2, P2R question papers and mark schemes, Nov 2026 question papers, examiner reports for the same series.
- Files on paperlords: `archive.paperlords.org/library/IGCSE/Mathematics B/<series>/…` (found 2026-12-02).
- If AU-2 (`sources:fetch`) has been pulled into the sprint, use it; otherwise download directly.
- Check: every file is a valid PDF; the manifest lists file, source URL, size and checksum.

**S-2 · Topic lists from the specification** · P0 · M
As a student, I want topics named the way my syllabus names them, so that I can find what I'm studying.
- `content/maths-b/topics.json`: topics for Paper 1 and Paper 2, each with its spec points and sort order.
- Every spec point belongs to at least one topic; a topic is only listed under a paper if recent past papers test it there.
- Test: schema validation; coverage check that no spec point is unassigned.

**S-3 · Pattern catalogue** · P0 · M per topic
As the content author, I want every past-paper question type per topic recorded, so that templates cover what students will actually face.
- `content/maths-b/analysis/patterns/<topic>.md`: type, paper, marks, part structure, answer kind, mark scheme logic, common mistakes from examiner reports. Own words only.
- Written by following the `analyze-topic` skill (AU-5), in a fixed format the template step reads.

**S-4 · Sample questions for style sign-off** · P0 · M
As the owner, I want to see about 10 real sample questions before any tooling is built, so that style and difficulty problems surface early.
- About 10 questions for the pilot topic (Paper 1 and Paper 2), hand-written in `content/maths-b/samples/<topic>.md`, each with answer, mark scheme points, explanation and common wrong answers.
- Owner reviews and signs off; feedback is recorded in the file and drives the template format (C-1).
- 2026-12-07: 11 samples for Number, primes and factors (Paper 1 and 2) in `content/maths-b/samples/number-and-factors.md`, made from the draft templates. **Waiting for the owner's sign-off.**

### E5 Marking engine

**M-1 · Core answer types** · P0 · L (split per type)
As a student, I want my answer accepted when it's mathematically right however I write it, so that I'm not marked wrong for formatting.
- Types: `number` (exact, s.f., d.p., accepted range), `exact` (fractions, surds, π), `expression` (equivalence + optional form checks), `equation`, `inequality`, `set`, `pair`, `vector`, `matrix`.
- Pure TypeScript in `features/marking`, no DB or React.
- Test: unit tests per type with right, wrong and edge-case inputs (target ≥ 95% line coverage for this module).

**M-2 · Marks per part and feedback** · P0 · M
As a student, I want marks per part and a specific message for known mistakes, so that I know exactly where I lost marks.
- Marks per part summed to a worksheet score; method marks via intermediate answer boxes; `commonErrors` matched to targeted feedback.
- Test: unit tests for partial marks and common-error matching.

**M-3 · Follow-through marks between parts** · P0 · M (raised from P1: nearly every Sets question marks later parts "ft their diagram")
As a student, I want later parts marked using my earlier answer when that's how Pearson marks them ("ft"), so that one early slip doesn't cost every later mark.
- A box can declare that its expected answer is computed from another box's response; the marker recomputes it from the student's value.
- Test: unit tests for ft across parts, including when the earlier answer is unreadable.

**M-4 · Venn diagram answers and region marks** · P0 · M
As a student, I want to fill in a Venn diagram on screen and get partial marks for the regions I got right, as Pearson does.
- New answer type `venn`: 2 or 3 sets (incl. layouts where some sets don't overlap), regions keyed by membership; each region holds an element list, a count, or an expression in x; blank is not 0.
- New mark rule: marks by number of correct regions, with thresholds per question (e.g. B3 all 8, B2 5–7, B1 2–4).
- Venn SVG rendering for given diagrams and for showing the correct diagram (the Venn part of C-4).
- Found by S-3 (Sets pattern catalogue, `content/maths-b/analysis/patterns/sets.md`).

**M-5 · Number forms: product of primes, single number** · P0 · S · ✅ done 2026-12-07 (with S-4)
- `number` specs take `form: "prime-factors"` (a product of primes, powers allowed) or `form: "plain"` (a single number, no working). An x between numbers counts as a times sign in number answers.
- Found by the Number pattern catalogue (`content/maths-b/analysis/patterns/number-and-factors.md`): "write as a product of prime factors" answers and HCF answers where Pearson doesn't accept 2 × 3.

**M-6 · Prime-product expressions and "any irrational in a range"** · P1 · S · ✅ done 2026-12-07 (Sprint 9)
As a student, I want "HCF in terms of x as a product of primes" and "write an irrational number between 3 and 4" marked properly, so that those Number questions can be practised.
- `expression` answers with a prime-product form (e.g. \(2^{2} \times 3^{x}\) accepted, \(4 \times 3^{x}\) not): patterns NPF4.
- An answer type that accepts any irrational exact value in a given range (roots of non-squares, multiples of π): pattern NPF7.
- Done: `expression` `form: "prime-factors"`; new `irrational` answer type (`{ type: "irrational", min, max }`, rationality worked out from how the answer is built). Templates `algebraic-powers` and `irrational-between` approved.

**M-7 · Surd answers "in the form a + b√c" and "a + √b"** · P0 · S · ✅ done 2026-12-08 (Sprint 9, with Indices and surds)
As a student, I want my surd answers checked against the form the question asks for, so that an unfinished answer like \(\frac{26 + 10\sqrt{7}}{2}\) isn't marked right.
- `exact` specs take `form: "a+b√c"` (a whole number plus whole multiples of simplified surds, no fractions) or `form: "a+√b"` (a whole number plus one surd with no multiplier). Wrong form gives the "form" feedback.
- Indices and surds (Paper 1 and 2, 30 worksheets each) published to production 2026-12-08.
- Found by the Indices and surds pattern catalogue (`content/maths-b/analysis/patterns/indices-and-surds.md`): Pearson's rationalising questions (IS6, IS7) and the "a + √b" B1.

**M-8 · A final answer in two boxes (minutes and seconds)** · P0 · XS · ✅ done 2026-12-08 (Sprint 9, with Measures, speed and money)
As a student, I want "give your answer in minutes and seconds" marked like Pearson (method mark for the working, full marks only when both are right), so that time answers aren't one awkward box.
- The `final` rule's `final` can list several boxes (`final: ["minutes", "seconds"]`): all of them correct earns full marks; otherwise method boxes earn their marks, capped at marks − 1.
- Found by the Measures, speed and money pattern catalogue (`content/maths-b/analysis/patterns/measures-and-money.md`): MM1 hard (hours and minutes) and MM4 (minutes and seconds).

**M-9 · Drawing answers** · P2 · L · later (owner, 2026-12-13)
As a student, I want to draw my answer on the diagram and have it marked, so that I can practise Pearson's drawing questions (about 2–3 per paper).
- A drawing input on a figure or grid: points, segments, arcs and circles, a shaded region, histogram bars, pie-chart sectors, and filling in the probabilities on a tree diagram.
- Marking within a tolerance (Pearson allows about ±2 mm); construction arcs shown as method marks.
- Then rewrite the templates that work around it now, in Pearson's wording:
  - Loci and constructions: "construct", "shade the region" (now: which labelled grid points are in a region, coordinate loci).
  - Transformations: "draw the image" (now: the coordinates of the image's vertices).
  - Histograms: "complete the histogram" (now: the height of the missing bar).
  - Pie charts: "draw a pie chart" (now: the sector angle).
  - Combined probability: "complete the tree diagram" (now: the trials described in words, a working box for one branch).
- Found by the pattern catalogues (`content/maths-b/analysis/patterns/`): every past-paper loci question is a drawing task.
- Physics (E15, 2026-12-15): about 200 drawing marks in 3½ years. Things students draw: rays and normals, field lines and poles, force arrows, sketch graphs and tangents, Sankey diagrams, particle arrangements, oscilloscope traces, orbits. Circuits are their own story (M-19), and plotting is M-18.

**M-10 · Calculus and trig notation in expression answers** · P0 · M · ✅ 2026-12-13
As a Further Pure student, I want answers like 2e^{2x}(x² + x + 1), −3 sin 3t, cos² A, 4 ln 2 or (e⁶ − 1)/3 marked, so that calculus and trig questions work with the maths keyboard.
- Checked 2026-12-13: plain `sin(3x)` works, but the LaTeX MathLive sends (`\sin x`, `\sin 3x`, `\cos^2 x`, `\ln x`) is unreadable, also in a template's expected value, and `e` is an unknown variable.
- Read `\sin`, `\cos`, `\tan`, `\ln`, `\log_a`, `\exp` with or without brackets (`\sin 3x` = sin(3x), `\cos^2 x` = (cos x)²); `e` is Euler's number (never a variable) in `expression`, `equation` and `exact`.
- `expression` with no variables marks an exact constant by value (with the usual simplest-form rules where asked).
- `plusConstant: true` for indefinite integrals: the answer must differ from the expected one by a constant and include one (+ c, + k, + A).
- Unit tests for each form; seeded sampling stays away from log/root domain edges (positive x where a log or root needs it).
- Found by the Further Pure catalogues: differentiation-and-integration, calculus-applications, addition-formulae (about 25–35 marks a paper).
- Done: `normalize.ts` brackets function arguments the way they are read on paper (`\sin x\cos x` = sin(x)·cos(x), `\ln x^2` = ln(x²), `\log_2 8` = log(8, 2), `sinx` too) and reads `\exponentialE` / `\mathrm{e}`. `e` is Euler's number unless a spec lists it as a variable (kept for old Maths B letters). `expression` may have `variables: []`. `plusConstant` marks a missing constant as `constant` ("add + c"); its canonical answer ends `+ c`. `exact` treats e and logs like surds (a decimal is `not-exact`). Points where a log or root is undefined are skipped by the sampler (at least 6 of 12 must be defined).

**M-11 · Equations with integer coefficients** · P1 · XS · ✅ 2026-12-13
As a student, I want "give your answer in the form ax + by + c = 0 where a, b and c are integers" marked as Pearson does, so that fractions in the final equation lose the mark.
- `integerCoefficients: true` on `equation`: after moving everything to one side, every coefficient must be an integer (any integer multiple still accepted).
- Found by the Further Pure catalogues: roots-of-quadratics RQ2 ("form a quadratic equation with integer coefficients"), coordinate-geometry, tangents-and-normals.
- Done: with `integerCoefficients`, a right equation written with a fraction, decimal, surd, π or e is marked `form`.

### E6 Content format and tooling

**C-1 · Template format** · P0 · M
As the content author, I want a typed `defineTemplate` format, so that each question type is written once and generates many questions.
- Seeded random number choice, so the same seed always gives the same question.
- Hand-written questions use the same format with fixed values.

**C-2 · Content checks** · P0 · M
As the owner, I want every question checked automatically, so that wrong answers or off-syllabus questions never reach students.
- `npm run content:check`: schema, spec refs belong to the topic, marks add up, LaTeX renders, answer recomputed by an independent check, known wrong answers rejected by the marker, similarity check against past-paper text.
- Runs in CI.

**C-3 · Worksheet builder** · P0 · M
As a student, I want 10 distinct worksheets per difficulty, so that I can keep practising without repeats.
- Builds 10 worksheets × 3 difficulties per topic per paper (P1: 10 questions, P2: 5), no duplicate questions within a topic.
- Test: deterministic output; no duplicates; correct counts.

**C-4 · Diagram generation** · P1 · M
As a student, I want geometry questions to have clear diagrams, so that I can answer them like on the real paper.
- SVG drawn from the question's numbers, labelled "Diagram NOT accurately drawn".

**C-5 · Diagrams for Further Pure** · P1 · M · ✅ 2026-12-14
As a Further Pure student, I want the figures Pearson prints (sectors and segments, vector diagrams, pyramids, prisms, cones), so that the questions look like the real paper.
- `renderFigure`: arcs and sectors (centre, radius, start and end angle), a shaded region (polygon or sector/segment), arrowheads on segments (vectors).
- 3D: a projection helper turning 3D points into figure points (hidden edges dashed) for pyramids, prisms and tetrahedra; ellipses for the circular faces of cones, cylinders and hemispheres.
- Snapshot tests like C-4. Graph plots (curves, asymptotes as dashed lines, shaded regions) already exist in `renderGraph`.
- Found by the Further Pure catalogues: radians, vectors, triangles-and-3d, rates-of-change.
- Done: `renderFigure` takes `arcs` (arc, sector or segment, optionally shaded or dashed), `shaded` polygons, `arrow: "end" | "middle"` on segments and `ellipses` (`hiddenBack` dashes the far half); `project()` turns 3D points into figure points (oblique view). Hidden edges are marked `dashed` by the template.

**C-7 · Chemistry diagrams** · P1 · L · done (2026-12-23), not published to production yet
As an O Level Chemistry student, I want the diagrams Pearson prints, so that I practise reading them and not only words about them.
- **Why:** 126 templates went live without a drawing. In the 2023–2026 papers about 100 questions are built on one (4CH1, both papers): apparatus most often, then electron diagrams, graphs, particle and structure diagrams, chromatograms and scales, displayed formulae.
- **Rule:** the diagram is needed for the answer (read, count, identify, compare, choose). Never decoration, never a copy of Pearson's. The description for screen readers says what is drawn, not what it means (dots and crosses, not "shared pairs").
- **Renderers** (`src/features/content/diagrams/`, pure, one colour, text at least 13 on a 340-wide canvas so it reads at phone width): `svg.ts` (shared pieces, lettered panels), `electrons.ts` (atoms with shells, ions, dot-and-cross), `displayed.ts` (displayed formulae, repeat units), `chromatogram.ts`, `energy.ts` (levels and profiles), `science-graph.ts` (plotted curves on a fine grid, for Physics too), `particles.ts` (states, mixtures, lattices, alloys, giant covalent), `periodic.ts` (outline of the table with lettered places), `scales.ts` (burette, thermometer, gas syringe, measuring cylinder), `apparatus.ts` (line drawings with lettered parts). `graph.ts` stays as it is: changing its output would replace every live Maths B graph question.
- **Storage:** SVG in the question, as before. Postgres compresses it: a dot-and-cross or displayed formula is 1.3–1.6 KB as text and adds about 0.3 KB stored. A new question with its answer key and indexes is about 3.3 KB in all.
- **Adding to live topics:** a new template used to reshuffle every worksheet of its topic (all its questions replaced). `release: 2` on a template now makes it take over only its share of positions; the other questions stay exactly as they were (`buildTopicWorksheets`). Once release 2 of a topic is live, a later batch needs `release: 3`: it takes its share from any older release and leaves the rest alone.

| Topic | Pattern | The student reads | Papers |
|---|---|---|---|
| atomic-structure | AS | an atom's shells: protons, group, period, mass number | 1, 2 |
| periodic-table | PT | lettered places on an outline of the table | 1, 2 |
| ionic-bonding | IB2 | atoms before and ions after electron transfer | 1, 2 |
| covalent-bonding | CB1, CB3 | dot-and-cross molecules; diamond, graphite, C60, silicon dioxide | 1, 2 |
| metallic-bonding | MB1 | a metal lattice with its parts lettered | 2 |
| extraction-of-metals | EX2 | a pure metal and its alloy | 2 |
| states-of-matter | SM1, SM2, SM4 | particle diagrams (1, 2); a heating curve (1); solubility curves (2) | 1, 2 |
| mixtures-and-separation | MS1, MS2, MS3 | particle boxes (2); separation apparatus (1); a chromatogram with a ruler (1, 2) | 1, 2 |
| gases-in-the-atmosphere | GA1 | two gas syringes after air has passed over hot copper | 1, 2 |
| electrolysis | EL | a molten salt's cell with lettered electrodes and ions | 2 |
| reactivity-series | RS3 | the rusting tubes | 1, 2 |
| acids-and-alkalis | AA3 | burette readings, start and end | 2 |
| energetics | EN1, EN3 | thermometer readings (1, 2); energy level diagrams (2) | 1, 2 |
| rates-of-reaction | RR1, RR3 | volume–time curves, one and compared (1, 2); a gas syringe (1); reaction profiles (2) | 1, 2 |
| organic-basics | OB1 | displayed formulae: name, formulae, isomers | 1, 2 |
| crude-oil-and-fuels | CO1 | the fractionating column | 1, 2 |
| alkanes-and-alkenes | AL | displayed formulae: saturated or not, bromine products | 1, 2 |
| alcohols-acids-and-esters | AC | functional groups and esters from displayed formulae | 2 |
| polymers | PO1 | monomer to repeat unit and back | 1, 2 |

- **Done:** 44 templates (28 patterns), all approved. Trial publish: 1,485 new questions, 1,485 retired, 5,325 of 6,810 unchanged; the new questions and answer keys take 4.5 MB. Every pattern and difficulty was opened on the worksheet page at 1280 and 390 px.
- **Learnt:** options get their own letters A, B, C, so letters in a drawing must match them or not be A–F at all (the structure to compare with is X, not A). Working shown to the student must add up with the rounded numbers printed.
- **Skipped, with reasons:** anything the student draws or labels on the figure (M-9) or plots (M-18); figures that only set the scene (Bunsen burner, thermite, rusting-prevention photos, heating a hydrated salt: the question is answerable without them); empirical-formulae, moles, equations, salts, chemical-tests, group-1, group-7 and reversible-reactions: their papers' figures are apparatus of that kind, or repeat a diagram asked in another topic (atoms of a group are in atomic-structure and periodic-table).

### E7 New data model

**D-1 · Practice schema** · P0 · M
As a developer, I want tables for subjects → papers → topics → worksheets → questions, so that the catalogue and attempts are stored cleanly.
- Tables: `subjects`, `papers`, `topics`, `worksheets`, `questions`, `answer_keys`, `attempts`.
- RLS: students read catalogue and their own attempts; `answer_keys` readable only by the service role.
- Test: integration tests for migrations and RLS (a signed-in student querying `answer_keys` gets nothing).

**D-2 · Publish script** · P0 · M
As the owner, I want one command to load approved content into a database, so that publishing is safe and repeatable.
- `npm run content:publish -- --subject maths-b --env staging`: runs checks, shows a diff, upserts by stable id, uploads diagrams, retires removed questions instead of deleting.
- Test: integration test that publishing twice changes nothing; retired questions keep old attempts valid.

### E8 Student practice flow

**P-1 · Browse the catalogue** · P0 · M
As a student, I want to pick O Level → Maths B Paper 1/2 → topic → difficulty → worksheet 1–10, so that I can go straight to what I need.
- Worksheets show done / score / not started.

**P-2 · Solve a worksheet** · P0 · L
As a student, I want answer boxes that fit the question (number with units, fraction, expression via MathLive, coordinates, matrix), so that I can enter answers the way I'd write them.
- One submission per worksheet attempt; answers saved on submit.

**P-3 · Results and explanations** · P0 · M
As a student, I want marks per part, the mark-scheme point I missed, and a worked explanation, so that I learn from mistakes.
- Test (P-1 to P-3): Playwright end-to-end: sign in → pick worksheet → submit mixed right/wrong answers → see correct marks and feedback.

**P-4 · Retry a worksheet** · P1 · S
As a student, I want to retry a worksheet, so that I can check I've fixed my mistakes. Best and latest scores both shown.

### E9 Content review tool

**V-1 · Review page** · P0 · M
As the reviewer, I want to see draft templates rendered with several sample versions, and approve or reject each with a note, so that only checked content is published.
- Local/dev only, admin only. Approval writes `status: approved` into the template file.

### E10 Pilot content

**T-1 · Pilot topic, Paper 1: Sets** · P0 · L
One Paper 1 topic: templates for all question types in its pattern catalogue, 30 worksheets × 10 questions, reviewed and published to staging.

**T-2 · Pilot topic, Paper 2: Sets** · P0 · L
Same for Paper 2: 30 worksheets × 5 questions.

### E11 Progress, mastery and gamification

**G-1 · Guided path per topic** · P1 · M
As a student, I want the app to pick my next worksheet from how I've done, so that I move from Easy to Hard at the right pace and reach mastery.
- Rules (owner, 2026-12-07, "thorough"): start at Easy; move up after 3 worksheets in a row at 75%+ at your level; move down after 2 in a row under 40%; Hard is mastered after 3 in a row at 80%+, and Guided keeps serving Hard to maintain it.
- Only the first try at each worksheet counts (a retry has seen the questions), until every worksheet at that level has been tried; then retries count too, so nobody gets stuck.
- Next worksheet: the first untried one at your level; when all are tried, the one with the lowest best score.
- Worked out from the attempts each time (pure function, no stored state), so it's always consistent with the history and unit-testable.
- Results page says when you've moved up or down and links to the next worksheet.

**G-1b · Topic page with Guided and Choose-myself tabs** · P1 · S
As a student, I want a clean topic page: a Guided tab (my level, the path, one Start button) and a Choose-myself tab (each difficulty as a row of numbered sets coloured by my best score), so that I can follow the path or pick freely.
- Catalogue shows my level per topic.

**G-2 · Keep XP, levels, streaks, badges, leaderboard** · P1 · M · ✅ done 2026-12-07
Rewired to new attempts; badges updated for the new structure.

### E12 Existing users and launch

**L-1 · Migrate existing users** · P1 · M · ✅ done 2026-12-07
As an existing student, I want to keep my account, XP and streak, so that the change doesn't reset my progress. Old AI/curated attempts archived, not deleted.

**L-2 · Production launch** · P1 · M · in progress (2026-12-13)
Production migration run (baseline marked as applied, new migrations pushed), content published, rollback plan written.
- ✅ Migrations: all 28 applied on production, in step with the repo.
- ✅ Content: Maths B, all 80 paper/topics published; a dry run shows nothing left to publish.
- ✅ Rollback plan: `docs/launch.md` (content, app deploy, migration, backup restore).
- ✅ Home page: says Edexcel IGCSE Maths B is live (it said O Level Maths and Physics; Physics isn't live) and no longer has the AI-era "Generation" card.
- ✅ Free allowance decided (E14 B-1): Easy free; Medium, Hard and Guided mode paid. `/pricing` and the profile describe it.
- Left for the owner: a signed-in student run on production (checklist in `docs/launch.md`); confirm Supabase backups; switch payments on when ready.
- ✅ Fixed 2026-12-13: the Content-Security-Policy now allows Cloudflare's analytics beacon (`static.cloudflareinsights.com`, `cloudflareinsights.com`), so Cloudflare Web Analytics can record visits.

### E13 Full Maths B content

**T-3 … · Remaining topics** · P1 · ✅ done 2026-12-13: all 40 topics on both papers (80 paper/topics) published to production.

### E14 Billing simplification (P2)
- **B-1** Free allowance ✅ decided and built 2026-12-13 (owner): Easy sets free; Medium, Hard and Guided mode on paid plans (`src/features/billing/access.ts`). Done 2026-12-13: AI and hybrid plans retired (inactive, existing subscribers keep them to period end), only the three curated plans are sold, credit code removed. Still to decide (owner): whether the three paid tiers should differ now that none has a set limit.
- **B-2** Re-enable payments when ready.

### E15 Further subjects (P2)
- Order (owner, 2026-12-13): **Further Pure Mathematics 4PM1**, then **Physics 4PH1**, then **Chemistry 4CH1** (all Pearson Edexcel International GCSE). Then Biology 4BI1, then A Level.
- **Further Pure 4PM1:** mostly fits the current engine (logs, calculus, series, binomial, trig identities, vectors). "Prove/show that" is asked as a value with method marks, as in Maths B.
  - Analysis ✅ 2026-12-13: all 22 pattern catalogues (`content/further-pure/analysis/patterns/`), from every sitting Nov 2023 – Nov 2026. `content:gaps -- further-pure` lists the needs: **M-10** (calculus and trig notation), **M-11** (integer coefficients), **C-5** (diagrams); M-9 (drawing) covers the sketch and shading marks, asked as values until then.
  - Order: M-10, M-11 and C-5 done ✅ 2026-12-14. Next: author the topics, algebra first (logarithms, surds, quadratics, roots-of-quadratics, factor-theorem, equations-and-inequalities, series, binomial, linear-programming, graphs), then calculus, trig, vectors and 3D.
- **Physics 4PH1:** two papers. Paper 1 is 110 marks in 2 h and covers everything except the "P" statements. Paper 2 is 70 marks in 1 h 15 and covers everything.
  - Setup ✅ 2026-12-15:
    - `content/physics/sources.json` lists the spec and 53 papers, mark schemes and examiner reports from Jan 2023 to Jun 2026. Files are fetched into the git-ignored `sources/physics/`.
    - `content/physics/topics.json`: 28 topics over 8 sections, 21 on Paper 1 and 28 on Paper 2.
  - Analysis ✅ 2026-12-15:
    - All 28 pattern catalogues are in `content/physics/analysis/patterns/`.
    - `content:status -- physics` shows all 49 paper/topics at `patterns`.
    - Every part of every question (253 questions, 2,340 marks) was sorted by what the student has to do. The counts are approximate because classification was automatic with hand fixes.

    | What the student does | Marks | Share | Markable now? |
    |---|---|---|---|
    | Explain / describe / discuss / evaluate (`written`, M-12) | 889 | 38% | yes |
    | One word or one point: name, state, give a reason (`text` or a 1-point `written`) | 245 | 10% | yes |
    | Calculate, incl. reading values off graphs and nuclear-equation numbers (`number`, `tuple`) | 769 | 33% | mostly: units and POT need M-17 |
    | State the formula linking … | 45 | 2% | no: M-16 |
    | Choose: multiple choice 67, tick tables 58, words from a box 16, matching lines 3 | 144 | 6% | no: M-13, M-14, M-15 |
    | Draw on a diagram: rays, field lines, arrows, sketch graphs, Sankey diagrams, circuits | 203 | 9% | no: M-9, M-19 |
    | Plot points, a best-fit line or a bar chart | 45 | 2% | no: M-18 |

  - By paper:
    - Paper 1 (1430 marks): 530 written, 417 calculation, 142 drawing.
    - Paper 2 (910 marks): 359 written, 290 calculation, 61 drawing.
  - Written-heaviest topics (written marks / topic marks):
    - thermal energy transfer 57/85
    - motor effect and induction 42/66
    - springs 42/78 (the practical)
    - fission and fusion 49/93
    - stellar evolution 49/98
    - magnetism 52/104
  - Calculation-heaviest topics:
    - momentum 55/94
    - work and power 57/98
    - moments 37/69
  - Authoring (2026-12-15, both papers, live in production as each is published):
    - work-and-power ✅. Skipped until C-6: completing a Sankey diagram (WP5).
    - thermal-energy-transfer ✅. Skipped: temperature–time sketches and tangents (TH4: C-6, M-9); plotting the bar chart (TH5: M-18).
    - fission-and-fusion ✅. Nothing skipped (nuclide equations use inline LaTeX).
    - gases ✅. Skipped: absolute zero from a KE–temperature graph (GA2: C-6).
    - momentum ✅ (Paper 2). Nothing skipped: directions are given in words.
    - density-and-pressure ✅. Skipped: choosing the pressure-arrow diagram for a bubble (DP5: C-6).
    - change-of-state ✅ (Paper 2). Skipped: drawing particles and sketching heating curves (M-9), reading a plotted curve (C-6).
    - transformers ✅ (Paper 2). Skipped: labelling a core-and-coils diagram (C-6); the transmission system uses labelled gaps (M-15).
    - energy-resources ✅ (Paper 2). Skipped: drawing a results table (needs an M-14 table input) and reading fuel bar charts (C-6); the data are given as numbers.
    - energy-transfers ✅ (both papers). Skipped: drawing a Sankey diagram to scale (M-9); its numbers and arrow widths are asked.
    - half-life ✅ (both papers). Skipped: decay graphs to read, mark or sketch (HL4: C-6, M-18, M-9) and plotting absorption data (M-18); readings are given as numbers.
    - atoms-and-radiation ✅ (both papers). Skipped: cloud-chamber tracks and deflection diagrams (C-6); properties are asked in words and tick tables.
    - electromagnetic-spectrum ✅ (both papers). Skipped: a drawn spectrum strip and labelling wavelength or amplitude on a wave (C-6, M-9); the strip uses word gaps.
    - stellar-evolution ✅ (SE1–SE2 both papers; SE3–SE4 Physics-only, Paper 2). Skipped: marking points or regions on a drawn HR diagram (M-9, C-6); regions are named and matched.
    - gravity-and-orbits ✅ (GO1–GO4 both papers). Skipped: drawing orbits and force arrows (M-9); asked as choices.
    - cosmology ✅ (CO1–CO3, Physics-only, Paper 2). Skipped: CO4 Hubble-style graphs and line of best fit (M-18, C-6); reading spectra diagrams (C-6).
    - motion ✅ (MO1–MO6 both papers). Skipped: drawn graphs, tangents and counting squares (C-6), sketches (M-9), plotting (M-18).
    - forces ✅ (FO1–FO6 both papers). Skipped: drawing force arrows (M-9), reading stopping-distance graphs (C-6).
    - springs ✅ (SP1–SP5 both papers). Skipped: sketching the graph (M-9), drawn graphs and scales (C-6), plotting (M-18).
    - moments ✅ (MT1–MT5, Physics-only, Paper 2). Skipped: diagrams with marked distances (C-6), drawing the weight arrow (M-9).
    - mains-electricity ✅ (ME1–ME3 both papers). Nothing skipped.
    - circuits ✅ (CI1–CI6 both papers). Skipped: circuit diagrams and symbols (M-19), plotting and sketching I–V graphs (M-18, M-9), drawn graphs (C-6).
    - static-electricity ✅ (ES1–ES6, Physics-only, Paper 2). Skipped: reading bar charts and graphs (C-6).
    - magnetism ✅ (MG1–MG2 both papers, MG3–MG5 Paper 2). Skipped: drawing field lines (M-9), plotting (M-18).
    - motor-effect-and-induction ✅ (MI1–MI5 both papers). Skipped: drawing force arrows (M-9), plotting (M-18).
    - waves ✅ (WV1, WV3–WV5 both papers). Skipped: measuring on drawn waves (C-6), drawing wavefronts (M-9).
    - light ✅ (LI1–LI4, LI6 both papers). Skipped: ray drawing and LI5 (M-9), measuring angles on diagrams (C-6), plotting (M-18).
    - sound ✅ (3.23 both papers; SO1–SO4 Paper 2). Skipped: reading and drawing traces (C-6, M-9).
  - **Engine bug, fixed ✅ 2026-12-21 (4d4c516):** the unit matcher accepted "J/kg" for "J/kg °C", because its case-insensitive pass read "kg" as K × g. Ignoring case now never splits a token into more units than its as-typed reading. Change of state CS3 asks for the SHC unit again.
  - **Engine bug, fixed ✅ 2026-12-15 (4869c11):** `number` answers below about 1e-9 matched any tiny answer. Exact, sf and range checks now compare relative to the size of the number, and the nudge before rounding is relative too. Gases GA5 (particle kinetic energy, about 10⁻²¹ J) went live after the fix.
  - Patterns skipped until M-18, M-19 or C-6 are listed under each topic's "Templates" heading in its catalogue; they are asked once those stories are built, never with a weaker answer type.
  - Engine gaps (from `content:gaps -- physics` and the catalogues). Every topic can start with `written`, `number` and `text`. The stories below are what is needed to ask Pearson's questions in Pearson's way.

- **M-13 · Multiple choice** · P1 · S · ✅ 2026-12-15
  As a Physics student, I want to pick one option from A–D, so that I can answer the 1-mark "Which of these…" questions that open most Physics papers.
  - A `choice` answer type: 2–6 options, each text or inline LaTeX, or a small rendered picture (circuit symbols, pressure diagrams, graph shapes), and one correct option.
  - Options are shuffled by seed. The answer key stores the option id, never its position.
  - Feedback for a wrong pick comes from the template (Pearson's mark schemes explain why each wrong option is wrong).
  - Also used for: choosing the anomalous row in a table, which graph shape, step-up or step-down.
  - Built: `choice` answer type (`answers/choice.ts`); options are text and/or a small picture; `shuffleOptions` in `generateQuestion`; `checkQuestion` checks every other option marks wrong.
  - Test:
    - Unit tests for marking.
    - The template check requires every distractor to mark wrong.
    - e2e: pick and submit.

- **M-14 · Tick tables, select-all, matching and ordering** · P1 · M · ✅ 2026-12-15
  As a Physics student, I want to complete tick tables, match items with lines and put stages in order, so that I can answer about 60 marks a year of Pearson's table questions.
  - Tick table: rows × columns, either one tick per row or any number. Examples:
    - independent / dependent / control variable
    - fission or fusion
    - increases / decreases / stays the same
    - which radiation each material stops
  - Select-all: tick every correct statement. A row with too many ticks scores 0, as Pearson's "reject row if more than one tick".
  - Matching: link each item on the left to one on the right (HR-diagram regions to objects, graphs to components).
  - Ordering: number the stages 1–n (a star's life cycle, the EM spectrum).
  - Mark rule: a mark per correct row or link, or Pearson's banding (e.g. "all 4 rows = 3 marks, 3 rows = 2"), set in the template.
  - Built: `tick-table` (mode `one` or `any`), `select`, `match` and `order` answer types (`answers/tables.ts`), marked item by item with the `regions` rule (select scores right ticks − wrong ticks); match's right column and the stages are shuffled by seed. Inputs are checkboxes and dropdowns, so all work from the keyboard.
  - Test:
    - Unit tests for each mode and for banding.
    - Keyboard-only input.
    - e2e for one table.

- **M-15 · Choosing words for a sentence** · P1 · S · ✅ 2026-12-15
  As a Physics student, I want to fill gaps in a sentence or passage from a word box or a dropdown, so that I can answer "complete the sentence using words from the box" and "give the direction" questions.
  - Each gap is a box with a fixed word list, which can be shared by several gaps and lets a word be used once or more.
  - Covers:
    - directions: up / down / left / right / into / out of the page
    - pole labels: N / S
    - step-up / step-down
    - electron transfer in static
    - star stages
  - Marked as a mark per gap, or by bands.
  - Built: `gaps` answer type (`answers/gaps.ts`): the text marks each gap as `[[id]]`, gaps pick from named word lists (shared, words reusable), a dropdown in each gap, marked per gap with the `regions` rule.
  - Test: unit tests; e2e fills a two-gap sentence.

- **M-16 · Formula recall** · P1 · M · ✅ 2026-12-15
  As a Physics student, I want "state the formula linking…" marked when I write it in words or symbols, in any rearrangement, so that I learn the formulas Pearson expects me to know (about 20 of them, worth 1 mark nearly every paper).
  - A `formula` answer type:
    - Accepts the relationship in standard symbols (`v = s/t`, `P = IV`, `ρ = m/V`) or in words (`speed = distance ÷ time`), in any rearrangement.
    - Marked as an equation in named quantities, reusing `equation` equivalence with a word-to-symbol map per formula.
  - Rejects a formula with units in it, or with "×" between words that are really the units.
  - The list of formulas students must recall is in spec 1.x–8.x; formulas Pearson gives on the paper are not tested this way.
  - Test: unit tests for each of the required formulas in words, symbols and rearranged forms, plus common wrong forms.
  - Built: `formula` answer type (`answers/formula.ts`). Words and symbols (Greek letters, subscripts, ½, ², "divided by", "squared") map to the template's quantities; the relation is checked by sampling, not with `equation`'s constant-multiple test, because rearranging `v = s/t` to `s = vt` multiplies by a variable. Units in place of quantities are marked `units-not-quantities`. `alternatives` for "× 100" forms. Unit tests cover the 21 recall formulas.

- **M-17 · Units, prefixes and the power-of-ten penalty** · P0 · M · ✅ 2026-12-15
  As a Physics student, I want my answer marked with its unit and prefix, as Pearson does, so that 25 kJ and 25 000 J are both right and 25 J loses the mark.
  - A `number` box can require a unit from an accepted set. Examples: `kg m/s` or `N s`; `Pa` or `N/m²`; `J/kg °C`. Prefixes are converted (mA, kΩ, kJ, MHz, nm, km/s).
  - The POT rule: a value that is right apart from a power of ten loses one mark (Pearson's "−1 POT"), not all.
  - Other accepted forms:
    - Efficiency as a decimal or a percentage.
    - Several accepted values where Pearson allows g = 9.8, 9.81 or 10.
    - Standard form input.
    - kelvin ↔ °C.
  - "Give the unit" as its own mark: the unit box marks separately from the value.
  - Built: `src/features/marking/units.ts`; `number` gets `unit`, `pot`, `ratio`, `alternatives`; a `unit` answer type; a value box can read its unit from a unit box (`unit.box`).
  - Test:
    - Unit tests for conversions, POT, the g alternatives and percentages.
    - Coverage stays ≥ 95%.

- **M-18 · Plotting on a grid** · P2 · M
  As a Physics student, I want to plot my results, draw a line or curve of best fit and draw a bar chart, so that I can practise the practical-skills marks (about 45 marks a year, plus the reads that follow).
  - A grid input:
    - Choose a scale from offered options, or give it.
    - Plot points (snapped to half a small square).
    - Draw a straight line or a smooth curve of best fit.
    - Draw bars.
  - Marking:
    - Points within ½ small square.
    - A best-fit line judged by its spread about the points.
    - Bars by height.
    - Labels and units on the axes chosen from lists.
  - Test:
    - Unit tests for the marking geometry.
    - e2e plots three points and a line.

- **M-19 · Circuit diagrams** · P2 · L
  As a Physics student, I want to complete a circuit diagram by placing components (ammeter in series, voltmeter in parallel, a thermistor, a fuse, an LDR), so that I can answer the circuit-drawing marks.
  - Slot-based: the diagram has positions in series and in parallel, and the student drops symbols into them.
  - Marked on topology (in series / in parallel with X), not on pixels.
  - Needs C-6 circuit rendering.
  - Test: unit tests for topology marking; e2e places a voltmeter.

- **C-6 · Physics diagrams** · P1 · L
  As a Physics student, I want the diagrams Pearson prints, so that questions look like the real paper and graph questions can be answered from the figure.
  - Graphs on a printed grid:
    - distance–time and velocity–time
    - force–extension
    - I–V
    - heating and cooling curves
    - decay curves
    - Hubble plots
    - oscilloscope traces with a timebase
    - waves with a scale
    - bar charts
  - `renderGraph` extended with gridlines at Pearson's spacing.
  - Circuits drawn from a component list and topology (cells, batteries, lamps, resistors, variable resistors, thermistors, LDRs, diodes, LEDs, fuses, switches, meters).
  - Apparatus line drawings:
    - beams on pivots
    - springs with masses
    - measuring cylinders with readings
    - manometers
    - magnets and wires with current symbols ⊙ ⊗
    - transformers
    - reactors
  - Astronomy diagrams:
    - ray diagrams with normals
    - orbit diagrams
    - HR diagrams
    - spectra with absorption lines
    - nuclide symbols in nuclear equations
  - Snapshot tests like C-4 and C-5.

- **M-9 for Physics:** drawing on a diagram is about 200 marks over the 3½ years. Things students draw:
  - rays and normals
  - field lines and poles
  - force arrows
  - sketch graphs and tangents
  - Sankey diagrams
  - particle arrangements
  - traces on a screen
  - orbits

  These become part of M-9 (see M-9), with tolerances per kind. Until M-9, catalogues name the workaround: a value, a direction (M-15) or a choice of shapes (M-13).

- **Recommended build order for Physics:**
  1. **M-17** units and POT. It touches about a third of the marks, and every calculation template depends on it.
  2. **M-16** formula recall: 1 mark on nearly every paper, and needed by every calculation topic.
  3. **M-13** multiple choice: small, and it unblocks the 1-mark openers.
  4. **C-6** diagrams: needed to show graphs and circuits even when the answer is a number or `written`.
  5. **M-14** tick tables, matching and ordering.
  6. **M-15** word choice.
  7. **M-18** plotting.
  8. **M-19** circuit drawing.
  9. **M-9** freehand drawing (later).

  Authoring can start after M-17 and M-16 with the written- and calculation-heavy topics:
  - thermal-energy-transfer, fission-and-fusion, gases, work-and-power, momentum, density-and-pressure, change-of-state, transformers

  Choice-heavy topics wait for M-13 to M-15:
  - stellar-evolution, atoms-and-radiation, electromagnetic-spectrum

  Graph and drawing topics wait for C-6, M-18 and M-19:
  - motion, circuits, light, magnetism
- **Chemistry 4CH1:** needs a chemical formula / balanced equation answer type (state symbols, ionic equations). Organic structures asked as names and formulae.
  - Started 2026-12-22 (owner: O Level Chemistry alongside IAL Chemistry, after Physics).
  - Setup ✅ 2026-12-22 (ba5ea45): `content/chemistry/sources.json` (the spec and 48 papers and mark schemes, May 2023 – Jun 2026; examiner reports only for May 2023) and `topics.json`: 28 topics over 4 sections, 24 on Paper 1 and 28 on Paper 2. Pearson's numbered statements are grouped into lettered spec points; C statements (Paper 2 only) have their own points, and topics made only of them are on Paper 2.
  - Analysis ✅ 2026-12-22: all 28 pattern catalogues are in `content/chemistry/analysis/patterns/`. `content:gaps -- chemistry` needs:
    - **M-21** chemical formulae and equations (`chem-formula`, `chem-equation`, `word-equation`): about two thirds of the topics write a formula or an equation. Shared with IAL Chemistry; the spec is agreed with that session before it is built.
    - **M-22** electronic configurations (`electron-config`: 2.8.1).
    - Drawing (M-9): dot-and-cross diagrams, displayed formulae and repeat units, energy level diagrams, metallic lattices. Until then these are asked in words, formulae and choices, and noted as skipped in each catalogue.
    - Plotting (M-18): solubility curves and rate graphs; readings are given as numbers until then.
  - Topics with approved templates (Pearson's patterns; what waits for M-21, M-22, M-9 or M-18 is noted per topic):
    - polymers ✅ (PO1–PO2 both papers, PO3 Paper 2). Drawing repeat units waits for M-9.
    - alcohols-acids-and-esters ✅ (AL1–AL3 Paper 2).
    - alkanes-and-alkenes ✅ (AK1–AK2 both papers).
    - crude-oil-and-fuels ✅ (CO1–CO3 both papers).
    - organic-basics ✅ (OB1–OB3 both papers). Displayed formulae wait for M-9.
    - reversible-reactions ✅ (RV1 both papers, RV2 Paper 2).
    - chemical-tests ✅ (CT1–CT3 both papers).
    - salts ✅ (SA1–SA3 both papers, SA4 Paper 2).
    - acids-and-alkalis ✅ (AA1–AA2 both papers, AA3 Paper 2).
    - extraction-of-metals ✅ (EX1–EX2, Paper 2). Drawing alloy structures waits for M-9.
    - reactivity-series ✅ (RS1–RS3 both papers).
    - gases-in-the-atmosphere ✅ (GA1–GA3 both papers).
    - group-7 ✅ (G71–G72 both papers, G73 Paper 2).
    - group-1 ✅ (G11–G12 both papers, G13 Paper 2).
    - electrolysis ✅ (EL1–EL3, Paper 2).
    - metallic-bonding ✅ (MB1 and structure from data, Paper 2). Drawing a lattice waits for M-9.
    - covalent-bonding ✅ (CB1–CB3 both papers). Dot-and-cross drawing waits for M-9; pairs counted instead.
    - ionic-bonding ✅ (IB1–IB3 both papers). Dot-and-cross drawing waits for M-9; ion configurations asked instead.
    - mixtures-and-separation ✅ (MS1–MS3 both papers). Drawn chromatograms are given as distances.
    - states-of-matter ✅ (SM1–SM3 both papers, SM4 Paper 2). Plotting a solubility curve waits for M-9.
    - empirical-formulae ✅ (EF1–EF2 both papers, on M-21 chem-formula). Nothing skipped.
    - periodic-table ✅ (PT1–PT3 both papers, on the M-22 answer type). Nothing skipped.
    - equations ✅ (CE1–CE3 both papers, on the M-21 answer types). Nothing skipped.
    - energetics ✅ (EN1–EN2 both papers, EN3 Paper 2). Skipped: drawing energy level diagrams (M-9).
    - rates-of-reaction ✅ (RR1–RR3 both papers; 3D profiles Paper 2). Skipped: plotting and drawing curves (M-18, M-9).
    - moles-and-reacting-masses ✅ (MR1–MR4 both papers). Nothing skipped.
    - concentration-and-gas-volumes ✅ (CG1–CG2, Paper 2). Nothing skipped.
    - atomic-structure ✅ (AS1–AS2 both papers). Nothing skipped.
- **M-21 · Chemical formulae and equations** · P0 · L
  As a Chemistry student, I want to type a formula or an equation and get Pearson's marks for each part of it, so that I can practise the questions on almost every Chemistry paper.
  - `chem-formula`: one substance or ion, typed as on paper (CuSO4, Ca(OH)2, CuSO4.5H2O, Fe3+, SO4 2-). `match: "exact"` (the same formula units) or `"composition"` (any formula with the right element counts); `charge` for ions; `accept` for other accepted forms.
  - `chem-equation`: a whole equation with →, -> or ⇌, marked as Pearson does: formulae, balancing (multiples and fractions allowed) and state symbols as separate items under `regions`/`each`; `ionic` (charge must balance, no spectator ions); electrons for half-equations.
  - `word-equation`: reactant and product names in any order, accepted name variants per species.
  - Test: unit tests per type with ≥ 95% coverage, and a template per type in the Chemistry equations topic.
- **M-22 · Electronic configurations** · P1 · S
  As a Chemistry student, I want to give an electronic configuration like 2.8.1, so that the Periodic Table and bonding questions can be asked.
  - Accepts 2.8.1, 2,8,1 and 2 8 1; IAL notation (1s2 2s2 2p6) if IAL Chemistry needs it.
- **Owner decision before Physics** ✅ 2026-12-14 (owner): "explain/describe" answers are marked step by step: the marking engine's rules first, then OpenAI only for the mark-scheme points the rules can't decide. Every student (free and paid) gets it, with a daily cap per student; if OpenAI fails, times out or the cap is reached, those points score 0 and are shown as "couldn't be checked" (the student can retry). This reverses E3's "no AI at runtime" for this one purpose only: no AI generation, no AI for any other answer type. Story **M-12**.
- **M-12 Written answers marked step by step** · P1 · L
  As a Physics student, I want my "explain" answers marked against the mark-scheme points, so that I get the marks I earned and see which points I missed.
  - `written` answer type (pure, in the marking engine): mark-scheme points, each with accepted phrasings (groups of synonyms that must all appear in one sentence) and rejected phrasings; a `points` mark rule (1 mark per point met, capped at the part's marks, Pearson's "any n from").
  - Rules give each point met / not met / unsure. Only unsure points go to OpenAI (`src/features/written-marking/`, the only folder the CI guard allows `openai` in): question, points and answer only (no user data), structured output, a "met" verdict must quote the student's own words. Results cached by point and normalised answer (`written_marking_cache`, service role only). Daily cap per student via `assertRateLimit`.
  - Results show each point: met (and by rules or AI) or missing.
  - Test: unit tests for the matcher and the AI step with a fake client; e2e runs without a key (rules only).
- **SW-1 Subject workflow** ✅ 2026-12-13: `content:stress` (300 seeds per difficulty), `content:approve` (stress-gated approve and log from a notes file), `content:gaps` (answer types and flagged needs across all catalogues); `new-subject` now runs every `analyze-topic` first, then `content:gaps`, then builds the missing engine pieces before any templates.

- **A Level (owner, 2026-12-21):** Pearson Edexcel International A Level, built in parallel with the O Level subjects. Order: **IAL Mathematics** (units P1–P4, S1, M1), then **IAL Chemistry** (units 1–6), then **IAL Physics** (units 1–6). Each unit is a paper in our model (`content/<subject>/topics.json`: `short` labels like S1, unit codes like WST01); the catalogue groups subjects by qualification and labels units (2026-12-21).
  - **IAL Mathematics (`ial-maths`, YMA01):** 58 topics over 6 units. Sources: the four latest sittings per unit (May/June 2025 – June 2026) and the June 2020 examiner reports (the latest the archive has). All 58 pattern catalogues written ✅ 2026-12-21. `content:gaps` needs:
    - Vector lines (P4): any point on the line and any multiple of its direction are right. Built ✅ 2026-12-21 as `tuple` with `vector: "parallel" | { along }`.
    - Regions with a curved boundary (P1 inequalities, y ≤ quadratic): already marked by `inequality` with `variables` (test added 2026-12-21).
    - Sketches, shaded regions, box plots and speed–time sketches: M-9 (asked as values until then, as Maths B and Further Pure do).
    - Free-form proofs (P2 proof, P4 proof by contradiction, identities): **M-20**. Until then proofs are asked as Pearson's marked steps (the key expression, the cases, the conclusion as a choice), never as a weaker "type the answer".
    - Topics live in production: **P1** all 12 ✅ 2026-12-21 (sketches, IN3 and PC2, asked as values until M-9). **P2** all 11 ✅ 2026-12-22. Skipped: sketches (EL5: M-9), proving the geometric sum formula (GS4: M-20). **P3** all 11, **P4** all 11, **S1** all 6 and **M1** all 7 ✅ 2026-12-22: IAL Mathematics complete (58 topics). Skipped: box plot and speed–time sketches (asked as values until M-9), free-form proofs by contradiction (marked steps until M-20).
    - Engine fixes found on the way: `\le7` with no space (as MathLive writes it) was unreadable; `inequality` takes `aliases` so a range can be written with f(x) (2026-12-21); answers only defined further from 0, such as ln(x − 7), were always marked wrong (2026-12-22).
  - **IAL Chemistry (`ial-chemistry`, YCH11):** started 2026-12-22 (owner: alongside O Level Chemistry). 48 topics over 6 units (WCH11–16; units 3 and 6 are the practical papers, split into tests, measurements and preparations). Sources: the specification and the four latest sittings per unit (Oct 2025 – Oct 2026; Oct 2026 has no mark schemes yet; the archive has no recent examiner reports). Setup ✅ 2026-12-22 (1f1bf5c). All 48 pattern catalogues written ✅ 2026-12-22. All 48 topics authored, reviewed and approved ✅ 2026-12-22 (136 templates, libs in `content/ial-chemistry/lib/`); local publish and e2e spot checks pass; production publish waits for the owner. Kc/Kp/Ka expressions are asked as choices until M-23. `content:gaps` needs:
    - **M-21** (`chem-formula`, `chem-equation`): in 30 of the 48 topics (formulae, full, ionic and half-equations, complex ions, fragment ions). Built by the O Level Chemistry session, not wired in yet. Tried for IAL: complex ions, half-equations and ionisation equations read; asked of that session: radicals (Cl•, CH₃•) for free-radical steps, and `^` charges inside an equation (`8H^+`).
    - **M-22** (`electron-config`, orbitals notation): IAL configurations read, including [Ar] cores and 4s/3d in either order; asked: `4s0` for ions.
    - **M-23** equilibrium-constant expressions (Kc, Kp, Ka): IAL only.
    - **M-24** condensed structural formulae for organic products (later): until then products are named (`text` with accepted spellings) or chosen.
    - Drawing (M-9): dot-and-cross diagrams, displayed and skeletal formulae, curly-arrow mechanisms, 3D complexes, apparatus diagrams, sketches. Until then asked as electron counts, names, `select` of features, `order` of steps and `choice` of diagrams. Plotting (M-18): enthalpy and thermometric graphs, best-fit lines.
    - IUPAC names use `text` with accepted spellings from a subject lib helper; cell diagrams are asked as `order` of parts or `choice` (two marks a paper, no new type).
  - **IAL Physics (`ial-physics`, YPH11):** started 2026-12-22 (owner: alongside IAL Chemistry). 39 topics over 6 units (WPH11–16; units 3 and 6 are the practical papers, split into measurements, uncertainties, planning and graphs). Sources: the specification, the SAMs and the four latest sittings per unit (Oct 2025 – Oct 2026; Oct 2026 has no mark schemes yet; no recent examiner reports). Setup ✅ 2026-12-22 (acd7429). All 39 pattern catalogues ✅ 2026-12-22 (a139565). `content:gaps` needs:
    - Units engine: farad, weber, radian (its own unit) and parsec ✅ 2026-12-22 (356fbb2).
    - Drawing (M-9): motion and SHM sketches, free-body diagrams, field lines, ray paths, H-R axes. Until then `choice` of sketches and `select` of forces. Plotting (M-18) for the Unit 3 and 6 graphs: processed values, gradients and constants are asked instead. Circuit drawing (M-19): `choice` of circuits.
    - Extended (*) questions: Pearson's indicative-content points are written points (1 mark each); the two linkage marks are not given, so these parts carry the indicative-content marks only.
    - Topics published locally (newest first):
      - planning-ii ✅ devising a plan, variables and apparatus, safety (3 templates)
      - measurements-and-instruments-ii ✅ techniques for accuracy, instruments and resolution, recording data, precision and accuracy (4 templates)
      - uncertainties-ii ✅ percentage uncertainty, compounding uncertainties, consistency with accepted values (3 templates)
      - graphs-and-results-ii ✅ logarithmic graphs, constants from log graphs, oscilloscope readings (3 templates)
      - thermal-energy ✅ specific heat capacity, specific latent heat, internal energy (3 templates)
      - ideal-gases ✅ gas equation, kinetic theory (2 templates)
      - binding-energy-fission-fusion ✅ binding energy, fission and fusion (2 templates)
      - radioactive-decay ✅ nature of radiation, nuclear equations, half-life and activity (3 templates)
      - simple-harmonic-motion ✅ conditions and graphs, mass-spring and pendulum (2 templates)
      - resonance-and-damping ✅ resonance, damping (2 templates)
      - gravitational-fields ✅ gravitation and g, gravitational potential, orbits, comparing fields (4 templates)
      - stars ✅ black body radiation, astronomical distances, H–R diagram (3 templates)
      - cosmology ✅ redshift, Hubble's law and fate (2 templates)
      - momentum-and-collisions ✅ impulse and force, collisions in two dimensions, elastic and inelastic (3 templates)
      - circular-motion ✅ angular velocity, centripetal force (2 templates)
      - electric-fields ✅ Coulomb's law, uniform fields, field lines and potential (3 templates)
      - capacitors ✅ capacitance and energy, charging and discharging (2 templates)
      - magnetic-fields-and-induction ✅ force on moving charges, force on a current, electromagnetic induction (3 templates)
      - nuclear-structure-and-accelerators ✅ nucleon and proton numbers, alpha scattering, accelerators, probing nucleons (4 templates)
      - particle-physics ✅ mass-energy, quarks and hadrons, conservation laws, relativistic lifetime (4 templates)
      - measurements-and-instruments-i ✅ measuring techniques, instruments and readings, recording data, safety and repeats (4 templates)
      - uncertainties-i ✅ mean and percentage uncertainty, reducing uncertainty, comparing with accepted values (3 templates)
      - planning-i ✅ method and measurements, variables and control (2 templates)
      - graphs-and-results-i ✅ calculations from data, linearising, gradients and constants (3 templates)
      - wave-properties ✅ wave equation, longitudinal and transverse, wave graphs and phase (3 templates)
      - superposition-and-stationary-waves ✅ interference, stationary waves, waves on strings (3 templates)
      - refraction-and-polarisation ✅ refractive index, total internal reflection, polarisation (3 templates)
      - diffraction-and-wave-particle ✅ diffraction, gratings, electron diffraction, pulse-echo (4 templates)
      - photons-and-photoelectric-effect ✅ photon energy, photoelectric effect, energy levels (3 templates)
      - current-and-resistance ✅ charge and current, resistors and power, I-V characteristics, resistance and temperature (4 templates)
      - resistivity-and-charge-carriers ✅ resistivity, drift velocity, potential along a wire (3 templates)
      - potential-dividers-and-emf ✅ potential dividers, e.m.f. and internal resistance, thermistors and LDRs (3 templates)
      - moments ✅ principle of moments, centre of gravity (2 templates)
      - work-energy-and-power ✅ work done, Ek and Egrav, power and efficiency (3 templates)
      - fluids ✅ density and upthrust, Stokes' law, falling-ball viscosity (3 templates)
      - materials ✅ Hooke's law, Young modulus, strain energy, stress-strain graphs (4 templates)
      - kinematics ✅ suvat, motion graphs, light-gate g (3 templates)
      - vectors-and-projectiles ✅ scalars and vectors, adding forces, projectiles (3 templates)
      - forces-and-momentum ✅ F = ma and free-body diagrams, third-law pairs, momentum (3 templates)
- **O Level Accounting (`accounting`, 4AC1):** started 2026-12-23 (owner: alongside IAL Chemistry and IAL Physics; A Level Accounting comes later, when the owner says so). 29 topics: 19 on Paper 1 (specification topics 1–3), 10 on Paper 2 (topics 4–5). Sources: the specification, 20 question papers and mark schemes (June 2023 – June 2026) and 12 examiner reports. All 29 pattern catalogues written ✅ 2026-12-23. `content:gaps` needs one thing, a layout answer type (**M-26**), in 24 of the 29 topics; the other five use existing types.
  - All 29 topics written, reviewed and approved ✅ 2026-12-23: 84 templates (56 on Paper 1, 28 on Paper 2), 870 worksheets, 3,180 questions; published on the local database only. Eval cases: `scripts/lib/written-eval-cases-accounting.ts` (64; checked against the rules, `marking:eval` not run yet).
  - Terms follow the specification's IFRS list (Appendix 5): inventory, trade receivables, revenue, statement of financial position, provision for irrecoverable debts, carrying value. Old terms (stock, debtors, bad debts, net book value) lose the mark, as Pearson's examiners say, with a note naming the current term.
  - **Not asked:** the five-mark "discuss", "advise" and "evaluate" questions that need a balanced argument and a supported decision (about 5–10 marks a paper). Marking them by points would pay for a list of facts and miss the judgement. Their finite parts are asked as `written` points or choices (state a benefit, explain a change in a ratio); the full questions wait for a marking method the owner trusts.
- **M-26 · Accounting layouts** · P0 · L · ✅ built 2026-12-23
  As an Accounting student, I want to write up accounts, journals, cash books and financial statements in the app and get Pearson's marks entry by entry, so that I can practise the questions that make up most of both papers.
  - **Why a new type:** tables.ts marks a fixed grid of ticks or ids; `ft` follows single number boxes. A ledger account needs free rows in any order, a label and an amount judged together, and totals that follow from the student's own rows.
  - **One pure type, `layout`** (`src/features/marking/answers/layout.ts`), for every layout. `form` is what the student sees (and all that reaches the browser): money columns, and sections made of printed lines or blank rows. `sides` puts debit and credit sections side by side (T-accounts, cash book); otherwise sections stack (journals, day books, petty cash, trial balance, statements). `entries` and `marks` stay in the answer key.
  - **Matching:** each expected entry is matched to at most one row of its own section, in any order: details and amount first, then details, then amount. A mark needs details and amount together, as Pearson's does. An amount in the wrong column, the same item on both sides, or the same item twice on one side earns nothing. So does an entry given two different amounts, or a guess could be right by trial: each extra row of that name costs one entry its own mark (not the dates mark too). Two real entries of one name are marked normally, and a name with no amount is ignored. An item that doesn't belong (drawings among the expenses) can't be part of an own figure: the first total with a mark that adds it in loses that mark, and later totals may follow it, so one mistake costs one mark. If the totals leave it out it costs nothing, but the row is shown as not belonging and the answer isn't marked right. Unless it has the amount of a right entry on the same side: then it is a second guess at that entry, which loses its mark (with or without a total; an account of the answer is never taken for a guess, nor is a "Total" row). A row that has already cost a mark (wrong side or section, old name, no details, twice, two amounts) still counts in the totals. What Pearson says (2023 to 2026 papers): the mark schemes print "of" beside totals, with no rule for items that don't belong; the November 2024 Paper 2 report says candidates lost marks by including office costs in the manufacturing account, and two Paper 1 reports (November 2023, June 2025) say control account data includes items that don't belong there on purpose. Any other stray row costs no mark, but the layout isn't `correct` while it holds a figure that is marked wrong.
  - **Own figures:** an entry can have a rule: a sum of the student's own entries or of a whole section (stray rows included), from this layout or an earlier part. It counts only when the figures it is built from are there, and, unless the entry is `signed`, only when it comes out on the side it is written on (a balance can't follow onto the wrong side; an own loss must be written as one). Left out: following a balance that belongs on the other side once the student's figures are wrong; they lose the c/d mark there. `marks` sets what it is worth (Pearson's "2/1of").
  - **Labels:** `answers/labels.ts` lists accepted names per account ("Bank" or "Cash book", "Returns inwards" or "Sales returns"); abbreviations of balance b/d and c/d are read. Old terms are refused with a note.
  - **Amounts and dates:** 3,500, $3 500, 3500.00; (250) or −250 for a negative; "31 Mar", "March 31", "31/3/25". One mark for all the dates, only where the question says so.
  - **Input:** typed details with suggestions from one subject-wide list (the same whatever the answer). On a phone the credit side sits under the debit side; Enter moves to the next cell; the two sides' totals add up as the student types. Results show each row right, wrong or own figure, with a reason, then the correct layout.
  - Rule `{ kind: "layout" }`: marks are the entries' marks added up. `columns` on a mark gives each balance of a two-column cash book its own mark, on one row or two. Test: unit tests ≥ 95% coverage, a component e2e on a 390 px screen and by keyboard, and own-figure and wrong-side cases from real mark schemes' logic.
- **M-20 · Proof answers** · P2 · L · later
  As an A Level student, I want to write a short proof (exhaustion, contradiction, an identity) and have each step Pearson credits checked, so that proof questions are practised in full.
  - Today: structured steps (`expression`, `gaps`, `choice`, `order`). A real proof type needs step-by-step parsing of algebra and logic; scope it before building.

- **M-25 · A second opinion on every written point** · P1 · S (owner, 2026-12-23)
  As a student, I want a wrong "explain" answer not to earn marks for using the right words, so that I can trust my marks.
  - The rules give marks for words, so "the nuclear charge decreases" could earn the point for "increases". The second opinion now checks every point the rules didn't turn down, and its verdict wins. A point the rules reject stays rejected, which saves calls.
  - Limits and costs are unchanged; boxes the rules can't decide are sent before boxes that are only being checked. Without a second opinion the rules' decision stands, so accept rules still have to be tight.
  - Counters for a submission's boxes are read together, not one after another.

- **M-23 · Equilibrium-constant expressions** · P1 · S
  As an IAL Chemistry student, I want to write Kc, Kp and Ka expressions and have them marked by species and powers, so that every equilibrium and acid question can be asked as Pearson asks it.
  - `k-expression`: `[A]^2[B]/[C]` style for Kc and Ka, `p(A)^2 / (p(B) p(C))` for Kp; any order of factors, × or juxtaposition, powers as ^2 or ²; species read as `chem-formula`s (charges allowed: `[H+][A-]/[HA]`). The spec lists numerator and denominator species with powers; solids and the solvent must not appear in a heterogeneous Kc. Units of K stay with `unit`.
  - Test: unit tests ≥ 95% coverage; one template each in equilibrium-constants and acids-and-ph. Agree with the O Level Chemistry session (it owns the chemistry answer module) before building.
- **M-24 · Condensed structural formulae** · P2 · M · later
  As an IAL Chemistry student, I want to give an organic product as a condensed formula (CH3CH(OH)CH3, (CH3)2CHOH) and have any correct way of writing that molecule accepted, so that products are asked without listing every spelling.
  - Parse condensed formulae to a molecular graph and compare graphs (isomers are wrong). Until then templates list accepted condensed forms (`chem-formula` with `accept`), or ask for the name.

### E16 Content production automation

Goal: after the pilot, producing a topic is a short, repeatable sequence of commands and skills, with people only reviewing, not doing manual steps. Everything we do by hand during the pilot gets turned into a script or skill before Sprint 8.

**AU-1 · Subject config** · P0 · S · ✅ done 2026-12-07
As the owner, I want each subject described in one file, so that adding Physics or a new series doesn't need code changes.
- `content/<subject>/subject.json`: qualification, Pearson code, papers, questions per worksheet per paper, worksheets per difficulty, source locations (paperlords path, Pearson spec URL).
- Test: schema validation; every script reads its settings from here.

**AU-2 · Source fetch script** · P0 · M · ✅ done (Sprint 4, `scripts/fetch-sources.mjs`)
As the content author, I want one command to fetch papers, mark schemes, examiner reports and the specification, so that sources are never gathered by hand.
- `npm run sources:fetch -- --subject maths-b [--series "May 2026"]`: downloads into `sources/<subject>/<series>/` with consistent file names (e.g. `2026-may_p1_qp.pdf`), skips files already present, writes `manifest.json` (source URL, size, checksum).
- Test: unit tests for URL building and file naming; a dry-run mode that lists what it would fetch.

**AU-3 · Text extraction** · P0 · S · ✅ done 2026-12-07
As the content author, I want each PDF turned into text and page images, so that analysis and the similarity check can read them.
- `npm run sources:extract -- --subject maths-b`: `pdftotext` per file, page images for diagrams, stored next to the PDFs.
- Test: extraction of a fixture PDF.

**AU-4 · Scaffolding commands** · P0 · S · ✅ done 2026-12-07
As the content author, I want new topics and templates created from a starter file, so that every one has the same structure.
- `npm run content:new -- topic|template …` creates the files with all required fields stubbed and the right spec refs pre-filled from `topics.json`.

**AU-5 · Authoring skills for Claude Code** · P0 · M · ✅ done 2026-12-07
As the owner, I want the whole question-making process written down as project skills, so that any future session (or person) follows exactly the same steps.
- `.claude/skills/analyze-topic`: read spec points and extracted past papers for a topic → write the pattern catalogue in the fixed format.
- `.claude/skills/author-topic`: read the pattern catalogue → write templates covering every pattern at all three difficulties → run `content:check` until clean → hand off to review.
- `.claude/skills/new-subject`: subject config → fetch → extract → topic lists.
- Each skill names its inputs, outputs, checks and the point where a person must review. Updated whenever the pilot teaches us something.

**AU-6 · One-command topic pipeline** · P1 · M · ✅ done 2026-12-07
As the owner, I want a single command that takes a topic from approved templates to staging, so that publishing never needs manual steps.
- `npm run content:pipeline -- maths-b <paper> <topic>`: check → build worksheets → publish to the local database → run the e2e spot check for that topic. (No staging: production is the staging environment, decision 2026-12-05.)
- Production publish stays a separate, explicit command.

**AU-7 · Content status report** · P1 · S · ✅ done 2026-12-07
As the owner, I want to see where every topic is, so that I can plan content sprints.
- `npm run content:status`: per topic, stage (patterns / templates / approved / published), template and worksheet counts, spec points not yet covered.

**AU-8 · New exam series watch** · P2 · S
As the owner, I want to know when a new series is released, so that patterns stay current.
- Scheduled check (monthly) for new sessions on the source sites; opens a GitHub issue listing what's new for each subject.


### E17 Engagement and gamification (P1)

Goal (owner, 2026-12-15): make practice a daily habit, the way Duolingo does, without changing how anything is marked. Every story is server-side and works out what it can from attempts (like G-1). Students are mostly under 18: nothing shows surnames or emails, and anything social or emailed needs an owner decision first.

**GM-1 · "You" on the leaderboard** · P1 · S · Sprint 10
As a student, I want to find myself on the leaderboard at a glance.
- My row says "You" and is highlighted in the accent yellow.
- If I'm outside the top 10, my own row and rank show under the list.
- Ranking is the same everywhere: sets done, then average score, then who got there first.

**GM-2 · Rank change notifications** · P1 · S · Sprint 10
As a student, I want to know when I move up or someone passes me, so that I come back to win my place back.
- After a submission: "You moved up to #k" for the student.
- Students they passed, within the top 50: "Navid passed you. You're now #k." At most 10 per submission.
- Only first names, as the leaderboard shows.

**GM-3 · Daily goal** · P1 · S · Sprint 11 · done (2026-12-21)
As a student, I want a daily XP goal (Casual, Regular, Serious, Intense), so that I practise a little every day.
- Progress ring in the navbar and on the profile; a notification and a small celebration when it's met.

**GM-4 · Results celebration** · P1 · S · Sprint 11 · done (2026-12-21)
As a student, I want finishing a set to feel rewarding.
- XP counts up on the results page; full marks get a celebration; the streak and daily goal show their new state.
- Respects reduced motion.

**GM-5 · Topic crowns** · P1 · S · Sprint 11 · done (2026-12-21)
As a student, I want to see which topics I've mastered at a glance.
- The catalogue shows a crown per topic for the guided-path level reached (Easy, Medium, Hard, Mastered), and the profile counts them.

**GM-6 · Weekly leagues** · P1 · L · Sprint 12
As a student, I want to compete each week with students at my level, not only with the all-time top 10.
- Leagues by weekly XP (Bronze → Silver → Gold → Platinum → Diamond), groups of about 30, reset every Monday (Asia/Dhaka).
- Top 5 move up a league, bottom 5 move down; notifications at the end of each week.
- Needs: league tables and a weekly job (owner decision on keeping the all-time board alongside).

**GM-7 · Streak freeze** · P1 · S · Sprint 13
As a student, I want one missed day not to wipe out a long streak.
- Earn a freeze for every 7 days of streak (hold at most 2); used automatically on a missed day, with a notification.

**GM-8 · Daily quests** · P1 · M · Sprint 13
As a student, I want small daily targets (e.g. "Finish a Medium set", "Score 80% or more twice", "Practise 2 topics") that give bonus XP.
- Three quests a day, picked by seed from the student's level; builds on the weekly challenges tables.

**GM-9 · Streak reminder email** · P2 · S · Sprint 13
As a student, I want a reminder in the evening if I haven't practised, so that I keep my streak.
- Opt-in only, one email a day at most, unsubscribe link. Owner decision needed (most students are under 18).

**GM-10 · Friends and invites** · P2 · M · later
Follow friends by invite link, a friends leaderboard, and a reward for inviting a friend who completes a set. Owner decision needed on social features for under-18s.

**GM-11 · Weekly recap** · P2 · S · later
A short recap each week (sets, XP, accuracy, topics improved), in the app and optionally by email.
---

## Sprint plan

| Sprint | Goal | Stories | Tests that must pass to close |
|---|---|---|---|
| **1** | Safe to change the code | F-1, F-2, F-3, A-1 | CI green; smoke e2e green on local Supabase built only from migrations; no `openai` in `src/` |
| **2** | Clean structure + syllabus | R-1, R-2, S-1, S-2 | Smoke e2e still green after the move; topics schema + spec coverage tests; source manifest check |
| **3** | Marking works | M-1, M-2, C-1 | Marking unit tests (≥ 95% coverage of `features/marking`); template determinism tests |
| **4** | Content pipeline end to end | C-2, C-3, D-1, D-2, S-3 (pilot topic) | Content checks in CI; RLS + migration integration tests; publish-twice test |
| **5** | Sets can be written and reviewed | M-3, M-4 (incl. Venn SVG), V-1, T-1 | Follow-through and Venn marking unit tests (coverage ≥ 95%); Venn SVG snapshot tests; content:check clean for Sets P1 with 10 worksheets per difficulty; review page e2e; all previous suites |
| **6** | First worksheets in a student's hands | P-1, P-2, P-3, T-2, C-4 (rest), P-4 | Full Playwright flow on production for Sets Paper 1 and Paper 2 (pick, solve incl. Venn input, results); all previous suites |
| **7** ✅ | Ready to launch | G-1, G-1b, G-2, L-1, R-3 | Migration rehearsal on a copy of production data; gamification unit tests; full regression |
| **8** ✅ | Content production automation | AU-1, AU-3, AU-4, AU-5, AU-6, AU-7 (AU-2 already done by `sources:fetch`) | `content:status` lists all 40 topics; `sources:extract` and `content:new` tested; `content:pipeline -- maths-b 1 sets` runs check → build → local publish → e2e spot check; skills written; all previous suites |
| **9+** ✅ | Content sprints | T-3… (3–5 topics each, using the E16 skills), S-4 before the first, L-2 when enough topics are live | Content checks + review sign-off per topic; e2e spot check per published topic |
| **10** | Find yourself, feel the race | GM-1, GM-2 | Unit tests for ranking and rank-change diffs; integration test for the rank function; leaderboard e2e (signed in and out); all previous suites |
| **11** ✅ | A reason to come back today | GM-3, GM-4, GM-5 | Daily goal and crown unit tests; results-page e2e with reduced motion; all previous suites |
| **12** | Weekly leagues | GM-6 | League assignment, promotion and reset tests (integration); e2e for the league page; all previous suites |
| **13** | Keep the streak alive | GM-7, GM-8, GM-9 | Streak freeze and quest unit tests; reminder email opt-in/out tests; all previous suites |

Content sprints (9+) carry on alongside the E17 sprints (10–13). S-4 (sample questions) and the E16 automation stories are in the backlog but not yet assigned to a sprint; they get pulled in at sprint planning.

Every sprint ends with: demo on staging → update this file (move done stories, re-order the backlog, adjust next sprint).

---

## Sprint log

### Sprint 1 — done (2026-12-02)
Goal met: safe to change the code. F-1, F-2, F-3, A-1 merged into `restructure`.

- Tests: no-AI guard ✓ · lint ✓ (0 errors) · typecheck ✓ · 14 unit tests ✓ · build ✓ · 13 e2e smoke tests ✓ (run twice, on a database built only from migrations).
- CI on GitHub: green on `006263a` (checks + e2e jobs). Took two fixes first: Vitest/coverage version mismatch, and a lockfile written by a different npm version than CI's (regenerated with npm 10.9.9 in a node:22 container).
- Bugs found and fixed:
  - Auth forms always required a captcha token, even with no site key. Now required only when a site key is set (production unchanged).
  - **Deleting a user with attempts failed** (stats triggers rebuilt rows for the deleted user). Fixed in migration `20261202000001`. This bug is also in production.
- Found, not changed:
  - The README's old SQL run order was wrong (it ran `billing.sql` after `profile_updates.sql`, which overwrote the newer sign-up function). The migrations now use the order the files were added to the repo.
  - `/privacy` and `/terms` still describe AI-generated feedback (owner to update the legal text).
  - Production was built from hand-run SQL (resolved 2026-12-07; see "Production database — migrated").

### Sprint 2 — done (2026-12-02)
Goal met: clean structure + syllabus. S-1, S-2, R-1, R-2 merged into `restructure`.

- **S-1:** 34 reference files in `content/maths-b/sources.json` (spec, sample assessments; QP+MS May 2026, Nov 2025, May 2025, Nov 2024 incl. P1R/P2R; Nov 2026 QPs; examiner reports May 2025 and Nov 2024). `npm run sources:fetch -- maths-b` downloads them into git-ignored `sources/` with a SHA-256 manifest. Every file's paper code and sitting checked from its first page. Examiner reports for Nov 2025 and May 2026 aren't published yet.
- **S-2:** `content/maths-b/topics.json` groups all 108 spec points (10 sections) into 40 topics. Schema + tests enforce that each point is in exactly one topic, and a local test cross-checks the list against the extracted specification text.
  - Decision: both papers list all 40 topics for now, because the specification says either paper may test any content. Narrowing per paper moves to S-3, where past-paper questions get tagged anyway.
- **R-1:** code grouped by feature (`src/features/*`, `src/shared/*`); `src/app` is routes only. Moves only.
- **R-2:** the two direct table queries moved into `data.ts`; billing data (927 lines), profile dashboard (763) and navbar (554) split into focused files; navbar's duplicated desktop/mobile blocks share components.
- Also fixed: remaining student-facing AI wording (missed in sprint 1), with an e2e test that guards it.
- Tooling: Node pinned to 22 (`.nvmrc`), `npm run lock:refresh` regenerates the lockfile with CI's npm, `next-env.d.ts` no longer tracked.
- Tests: typecheck ✓ · lint ✓ (0 errors) · 22 unit ✓ · build ✓ · 14 e2e ✓ (two consecutive cold runs). CI green on `96b9b53` (checks + e2e). One e2e run had a single first-request failure right after a `next.config.js` change; not reproducible.
- Found, not changed: `src/app/billing/manual/page.tsx` has an unused `selectedPlan` variable (from the payments-off commit).

### Sprint 3 — done (2026-12-02)
Goal met: marking works. M-1, M-2, C-1 merged into `restructure`.

- **M-1** (`src/features/marking`): `checkAnswer(spec, input)` for number, exact, expression, equation, inequality, set, tuple, matrix and text answers, each returning correct or a reason (empty, unreadable, wrong, not-exact, form, standard-form, units, unknown-variable, count). Reads plain text, Unicode and LaTeX. Uses mathjs (Apache-2.0).
- **M-2:** mark rules `all`, `each`, `final` (Pearson's "correct answer scores full marks", else method marks capped below full), known-mistake feedback, general feedback by reason.
- **C-1** (`src/features/content/template.ts`): `defineTemplate`/`defineQuestion`, seeded RNG, `generateQuestion` with a self-check on every question. The self-check caught a real mistake in the test template (a "common error" equal to the right answer).
- Tests: 173 unit ✓ · marking coverage 99.2% statements / 97.2% branches (CI now fails below 95%) · lint ✓ · typecheck ✓ · build ✓ · 14 e2e ✓. CI green on `08f939f` (checks with coverage thresholds + e2e).
- Known limits, recorded so they aren't surprises later:
  - Method marks come only from intermediate answer boxes; follow-through between parts isn't supported yet (new story M-3).
  - "Simplified" means no more complex than the expected answer and no unfinished number operations; a heuristic, not a full algebra system.
  - "Fully factorised" checks irreducibility for one-variable polynomials (quadratics by discriminant, cubics and up by rational roots); multi-variable factors only check for common factors.
  - Expression equivalence is by evaluating at 12 seeded points, so it's deterministic but not a proof.
  - Not used by any page yet; the solve and results pages switch to it in sprint 5 (P-2, P-3).

### Sprint 4 — done (2026-12-05)
Goal met: content pipeline end to end. S-3 (Sets), C-2, C-3, D-1, D-2 merged into `restructure`.

- **S-3:** `content/maths-b/analysis/patterns/sets.md`: 9 patterns from the 8 Sets questions in Nov 2024 – Nov 2026, with mark schemes, common mistakes and spec coverage (all of 2A–2I). Sets appears in **both papers**.
- **C-2:** `npm run content:check`: metadata vs topics.json, generation and self-checks over 25 seeds per difficulty, variety, LaTeX, and copying against past papers (local only). In CI.
- **C-3:** `buildTopicWorksheets`: 10 worksheets per difficulty (P1 10 questions, P2 5), deterministic, no repeats in a topic, approved templates only.
- **D-1:** `practice_*` tables. Answer keys are server-only, and attempts are written only by the server. RLS covered by integration tests (`npm run test:integration`, in CI).
- **D-2:** `npm run content:publish`: dry run by default, insert/update/retire diff, never deletes, needs `--confirm <host>` for non-local targets.
- Bugs found by tests before they shipped:
  - publishing more than 1000 rows would have silently missed live rows (API page limit); now paged
  - retiring 200 ids at once made the URL too long; now batched
- Tests: 207 unit ✓ (coverage thresholds met) · 16 integration ✓ · lint ✓ · typecheck ✓ · build ✓ · 14 e2e ✓ · content:check ✓.
- CI green on `8222c2e` (checks + integration + e2e). The first push failed before any job ran: a CI step name containing a colon broke the YAML. It's now quoted, and a unit test parses every workflow file.
- Found, not changed: Vercel deploys `restructure` as previews; check the preview environment points at a non-production Supabase.
- Decided: pilot topic is **Sets** for both papers. Sprints 5 and 6 reordered (owner, 2026-12-05): Sets needs M-3 and M-4 before its templates, so Sprint 5 builds those, the review page and the Paper 1 templates, and the student flow moves to Sprint 6.

### Sprint 5 — done (2026-12-07)
Goal met: Sets can be written and reviewed. M-3, M-4, V-1, T-1 on `main`.

- **M-4:**
  - Venn answer type (overlap / row / nested layouts; elements or counts or expressions in x; blank count ≠ 0) and the `regions` mark rule (B3/B2/B1 by correct regions).
  - `renderVenn` SVG drawing, checked by eye and snapshot-tested.
- **M-3:** follow-through rules as data (`venn-count`, `venn-probability`, `expression`); refs only to earlier boxes. The template self-check proves each rule reproduces the answer from correct earlier answers.
- **T-1:** 10 Sets Paper 1 templates covering all 9 catalogue patterns (status: draft). All 30 worksheets build (300 distinct questions); a test guards it.
- **V-1:** `/admin/review` with rendered samples, answers, mark schemes and explanations. Approve edits the template's status; reject needs a note; both are logged.
- Bugs found and fixed along the way:
  - **MathJax race:** maths could show raw `\( \)` on any page depending on load timing (`MathText` gave up if the library loaded after it). Also affected student pages.
  - **HTML in content:** `<br/>` in stems would have shown literally; content now uses newlines and the schema rejects HTML.
  - **Copying check:** flagged shared number lists ({1, …, 12}) as copying; it now counts only words.
  - **Mark schemes vs marking:** two templates' mark schemes promised method marks the rule didn't give; both now have working boxes so the marking matches.
  - Invalid HTML nesting (hydration error) on the review page.
- Tests: 274 unit ✓ (marking coverage ≥ 95%) · 16 integration ✓ · 16 e2e ✓ (incl. review page) · content:check 0/0 ✓ · lint ✓ · typecheck ✓ · build ✓. CI green on `6719f81`.
- Found, not changed:
  - The layout's MathJax config uses two options MathJax no longer recognises (`displayOverflow`, `linebreaks`): harmless warnings.
  - Hard Sets P1 worksheets come to about 32–41 marks (mostly multi-part Venn questions); review whether that's the right length.
- ~~**Next for the owner:** review the 10 Sets templates~~ Done by Claude (see below).

### Sets Paper 1 templates — reviewed and approved (2026-12-07)
- All 10 templates reviewed against `docs/content-review.md` (10 samples per difficulty, seeds 10–14 and 20–24) and approved; reasons per template in `content/maths-b/review-log.json` (reviewer `claude`).
- Problems found and fixed before approving:
  - **venn-three-sets:** (b) and (c) could ask for the same region in different notation (`A ∩ B ∩ C'` and `B ∩ A ∩ C'`). Now compared by region.
  - **subset-max:** hard gave the same question as medium. Hard now adds a third condition (`D ∩ E = ∅`). Guards so reading ⊂ as "proper subset" can't change the answer, and the two given sets are never nested.
  - **Explanations:** mixed and/or was ambiguous ("in F or in E and in G" for `F ∪ (E ∩ G)`); now bracketed. venn-read used region codes ("regions A, AC"); now plain names ("A only, A and C only").
  - **Easy listed sets** almost always shared one member, so easy probabilities were nearly always 1/n. Overlap is now 1–3 members.
  - Wording: "1 members"; group nouns "members of a youth club", "people at a concert" → "club members", "concert-goers".
- Tests: 275 unit ✓ · content:check 0/0 ✓ · content:build (approved only) ✓ · lint ✓ (1 existing warning in the Turnstile widget) · typecheck ✓ · build ✓.

### Production database — migrated (2026-12-07)
- Schema comparison (production dump vs migrations) found drift from hand-applied SQL. New migration `20261201000001_reconcile_with_production` makes both identical, keeping the correct version of each object; production's plan-limit trigger was newer than the repo's.
- Baseline 22 migrations marked as applied; reconcile, user-delete fix and practice schema pushed. Re-dump confirms production matches the migrations (tables differ only in column order); `practice_*` RLS, policies and grants as designed; user-delete fix live.
- From now on production gets schema changes only through `supabase db push`.

### Sprint 6 — done (2026-12-07)
Goal met: first worksheets in a student's hands. P-1, P-2, P-3, P-4, T-2, C-4 on `main`.

- **Production:** Sets content published to production (owner's go-ahead): 60 worksheets, 450 questions; a second dry run shows nothing pending. The owner ran the flow on intelled.org in Chrome (pick, solve incl. Venn input, results, retry): working. Not automated: the e2e helpers refuse non-local databases, the in-app browser fails the Turnstile check, and the Chrome extension wasn't connected.

- **P-1:** `/practice` is now the catalogue (subject → paper → topic, "n of 10 done"); topic page lists worksheets 1–10 per difficulty with best / latest / not started.
- **P-2:** answer boxes fit the question: plain text, set keypad (∈ ∉ ⊂ ∩ ∪ ℰ …), MathLive for expressions/equations/inequalities, tuple, matrix, and a Venn input that draws the student's diagram as they type. Draft kept in the browser until submitted; blank boxes need confirming.
- **P-3:** marked on the server (`submitWorksheetAction`: zod-validated responses, keys fetched with the service role, marking engine, attempt inserted by the server with question hashes). Results show marks per part and box, the correct answer, both Venn diagrams, feedback, ft notes, mark scheme and explanation.
- **P-4:** retries make new attempts; best and latest shown on the results and topic pages.
- **T-2:** 6 Sets Paper 2 templates (5 extend reviewed P1 templates with probability, conditional probability, "exactly two" and ft parts; `list-count` is new). Reviewed and approved; reasons in `content/maths-b/review-log.json`. 30 worksheets × 5 questions (about 22 / 29 / 36 marks).
- **C-4:** `renderFigure` geometry diagrams (points, polygons, side and angle labels, right-angle marks, circles), labelled "Diagram NOT accurately drawn"; snapshot-tested.
- Bugs found and fixed:
  - **Results never shown (Next 16):** navigating from the worksheet page into its own nested route (`/worksheets/[id]/attempts/[id]`) didn't commit after a full page load, so the form stayed on "Marking…". Results moved to `/practice/attempts/[id]`; the action now `redirect`s there. Reproduced by hand on a production build before and after.
  - Hydration error on the results page (a `div` inside a `p`); MathLive fonts blocked by CSP (MathLive now pinned to 0.111.4); client bundle pulled in `node:crypto`.
  - Method-mark validation checked the total instead of each box, so "B1 for numerator or denominator" couldn't be written.
  - Review fixes in P2 templates: `list-count` could give away (c) in (a)/(b) and had seeds with no valid question; "6 = 6" in explanations; `P' ∪ Q` described ambiguously (now "outside P or in Q", shared helper).
  - The review-page e2e test assumed no approved templates; it now starts from a draft in its content copy.
  - The new practice pages sat under the fixed navbar (owner, on production); they now use `ViewportSection` like the other pages.
- Tests: 287 unit ✓ (marking coverage ≥ 95%) · 16 integration ✓ · 20 e2e ✓ (new: Sets P1 and P2 pick → Venn input → results → retry; mark scheme not sent to students) · content:check 0/0 ✓ · lint ✓ (1 existing warning) · typecheck ✓ · build ✓.
- Not done / follow-ups:
  - New attempts don't charge credits (E14 open decision) and didn't feed XP or streaks until G-2 (done 2026-12-07).
  - Probability answers accept fractions and decimals, not percentages.
  - The old "create a curated set" e2e flow was removed: `/practice` no longer links to it. Legacy sets stay viewable until L-1.
  - `npm run test:integration` empties the local `practice_*` tables, so the local catalogue is empty afterwards until `npm run content:publish -- maths-b --apply`.
  - Production's CSP blocks Cloudflare's Web Analytics beacon (console error on every page): turn the beacon off in Cloudflare or allow it in the CSP.

### G-1 and G-1b pulled forward (2026-12-07)
Owner asked for guided practice and a cleaner topic page straight after Sprint 6 ("worksheet 1, 2, 3 looks ugly"). Both are Sprint 7 stories, so this is the start of Sprint 7, not a new sprint.

- **G-1 guided path:** `guidedPath` (pure) replays the attempts in time order with the agreed "thorough" rules. Results page says when you move up, down or master the topic, and links to the next set.
- **G-1b topic page:** Guided tab (level, Easy → Medium → Hard → Mastered path, streak towards the next level, one Start button; "Review" with the hardest set once all are tried) and Choose myself tab (one card per difficulty, sets as numbered tiles coloured by best score, legend). Catalogue shows each topic's level. "Worksheet N" is now "Set N".
- Tests: 305 unit ✓ (13 path rules, 5 status texts) · 21 e2e ✓ (new: guided starts on Easy, moves to Medium after 3 sets at 80%, catalogue shows the level) · lint ✓ · typecheck ✓. Checked by eye at desktop and phone widths.
- Still to do in Sprint 7: G-2, L-1, R-3.

### Speed and the Admin link (2026-12-07)
Owner: clicks felt slow, and the Admin link only appeared after a reload.

- **Region:** Vercel functions ran in Washington (`iad1`) while the database is in Seoul, about 190 ms per query. `vercel.json` now pins functions to Seoul (`icn1`).
- **Fewer round trips:** auth uses `getClaims()` (local JWT check) once per request instead of `getUser()` three times (middleware, layout, page); the catalogue is cached for 5 minutes; topic and results pages run their queries in parallel.
- **Instant feedback:** loading skeletons for the catalogue, topic, worksheet and results pages.
- **Admin link:** the root layout isn't re-rendered on client navigation, so after signing in it kept the signed-out navbar. The navbar now refreshes the layout when the browser's user differs from the one it was rendered for. New e2e test (failed before the fix).
- Trade-off: a session revoked elsewhere stays valid until its access token expires (1 hour).
- Tests: 305 unit ✓ · 16 integration ✓ · 23 e2e ✓ · lint ✓ · typecheck ✓ · build ✓.

### G-2 gamification for worksheets (2026-12-07)
- Worksheet attempts now run the same database rules as legacy sets (streak, XP, level, badges, weekly challenge, leaderboard, learning stats). One shared function `apply_attempt_gamification`; counts read the `scored_attempts` view.
- Anti-farming: only a worksheet's first try is a scored set; a retry earns XP only for improvement (1 XP per 10 points over the best try), no score badges; every attempt keeps the streak.
- New badges: Explorer (3 topics), Moving Up (guided level up), Topic Master (guided mastery).
- Fixed: level-up and badge notifications never fired for legacy sets (the after-snapshot came from a request cache). Both flows now use fresh snapshots.
- Existing worksheet attempts: stats and leaderboard recomputed by the migration; XP and badges start from the next attempt.
- Tests: 308 unit ✓ · 23 integration ✓ (new: 7 trigger tests) · 24 e2e ✓ (XP after first try and retry) · lint ✓ · typecheck ✓ · build ✓ · db:reset ✓.
- Production: migration pushed 2026-12-07 (owner approved).
- Still to do in Sprint 7: L-1, R-3.

### R-3 persistent rate limiting (2026-12-07)
- `rate_limits` table + `hit_rate_limit(key, limit, window_ms)`: one atomic upsert per hit, fixed windows, expired rows swept now and then. Service role only (RLS on, no policies, execute revoked from anon/authenticated).
- `assertRateLimit` is async and calls it; the three callers (worksheet submit, legacy generate, legacy submit) await it. Limits unchanged. If the database can't be reached the hit is allowed and logged.
- Tests: 311 unit ✓ (3 new) · 29 integration ✓ (6 new: limit, separate keys, new window, 20 concurrent hits with limit 5 → exactly 5 allowed, bad input, no student/visitor access) · 24 e2e ✓ · lint ✓ · typecheck ✓ · db:reset ✓.
- Production: migration pushed 2026-12-07 (owner approved).
- Still to do in Sprint 7: L-1.

### L-1 existing users and the legacy archive (2026-12-07) · Sprint 7 done
- Owner decisions: rehearse on a copy of production; unsubmitted old sets become read-only.
- Nothing is converted or deleted: accounts, XP, levels, streaks, badges and challenges already live where the new flow reads them, and old attempts count in stats through `scored_attempts` (G-2).
- Migration `l1_archive_legacy_sets`: drops the plan-limit trigger that deleted old sets; students lose insert/update/delete on the legacy tables. This closed two holes: students could insert `worksheet_attempts` rows with any score (earning XP since G-2) and delete their own sets.
- `/practice/[id]` is a read-only archive page (answers, marks and feedback if submitted). Profile: Progress shows worksheet topics with their guided level; "Problem Sets" is now "Archived sets" (all of them, no plan cap); overview shows sets completed and topics started.
- Deleted the unused legacy code: set creation and submit actions, attempt and practice forms, old grading and answer matching, confetti.
- Rehearsal on a copy of production (14 users, 54 old sets, 27 old attempts, 1 worksheet attempt): restored at production's schema, migrated, and every user's XP, level, streaks, badges, challenges, sets, attempts, leaderboard row, stats, notifications and subscriptions were identical before and after. As each real user (RLS), all 14 read exactly their own archive and all 14 direct inserts were refused. The copy was deleted afterwards.
- Tests: 311 unit ✓ · 33 integration ✓ (4 new archive tests) · 24 e2e ✓ (archive pages and profile, profile Progress level) · lint ✓ · typecheck ✓ · db:reset ✓.
- Production: migration pushed 2026-12-07 (owner approved).
- Sprint 7 exit criteria met: migration rehearsal on production data, gamification tests, full regression.

### Sprint 8 — content production automation (2026-12-07)
Goal met: making a topic is a fixed sequence of skills and commands.
- **AU-1:** the subject config is `topics.json` (papers, worksheets, spec, topics; already schema-checked) plus `sources.json` (now schema-checked: kinds, series, paper, path naming, unique paths). No separate `subject.json`: it would duplicate both.
- **AU-2:** already done by `sources:fetch` (Sprint 4).
- **AU-3:** `sources:extract` (text, `--pages` for page images; skips up-to-date outputs). `content:check` reads the extracted text instead of re-running pdftotext.
- **AU-4:** `content:new` makes a pattern-catalogue starter (Sets format, spec points filled in) or a draft template stub (id, spec refs, status); never overwrites; a stub fails `content:check` until written.
- **AU-5:** project skills `analyze-topic`, `author-topic`, `review-topic`, `new-subject` in `.claude/skills/`, written from how Sets was done (incl. the review fixes that recurred).
- **AU-6:** `content:pipeline` = check → build → local publish → e2e spot check (`tests/e2e/topic-spot-check.spec.ts`; in normal e2e runs it checks every published topic). Strips `PUBLISH_SUPABASE_*` so it can only publish locally. No staging (decision 2026-12-05).
- **AU-7:** `content:status` per paper/topic: stage, templates, missing difficulties, uncovered spec points, latest production publish from `publish-log.json` (written by `content:publish --apply` to a non-local target; seeded with the Sets publish).
- Tests: 333 unit ✓ (status, sources, scaffold, pipeline, extract on a fixture PDF) · 25 e2e ✓ (spot check) · content:check 0/0 · lint ✓ · typecheck ✓. `content:pipeline -- maths-b 1 sets` ran end to end.
- AU-8 (new-series watch, P2) not started.

### Sprints 9+ — Maths B content (2026-12-07 to 2026-12-13) · done
Goal met: every Maths B topic is live on both papers.
- 40 topics, 80 paper/topics, 2400 worksheets and 18000 questions in production (`publish-log.json`). Each topic went patterns → templates → `content:check` 0/0 → review and approval (logged in `review-log.json`) → build → local publish → e2e spot check → production publish.
- Marking and diagrams added on the way: M-6, M-7, M-8; graph steps, labels, shapes and decimal grid steps; value tables; selected point names; helpers for curves, matrices, transformations and vectors.
- Workarounds until M-9: drawing questions are asked as coordinates, numbers or text (see M-9); tree diagrams are described in words.
- Spec points left uncovered on one paper were filled on 2026-12-13 (see below); `content:status` now shows none.
- Last release: 22 topics (sequences to combined probability), published 2026-12-13. Before publishing: content:check 0/0, every build clean, spot check per paper/topic, lint, typecheck, 503 unit, build, 33 integration, 25 e2e, CI and Vercel green.
- Next: L-2 (launch: rollback plan, full student run on production); E14 needs the free-allowance decision.

### Maths B spec gaps per paper (2026-12-13) · done
Every spec point now has questions on both papers (`content:status`: none uncovered).
- 13 new templates: Paper 1 grouped averages, independent events, without replacement and conditional probability, coordinates (midpoints, lengths, areas), tangent gradients; Paper 2 kinds of number and a four-operations problem, calculator rounding, set symbols, functions as mappings, identity and zero matrices, symmetry of regular polygons, similar and congruent triangles, averages from frequency tables.
- 5 approved templates had spec refs widened where they already test the point (catalogue mapping): P1 functions 4B, P2 vectors 8A/8C, P2 angles 6A, P2 loci 6N.
- Published questions are now immutable (migration `immutable_practice_questions`): a changed question is a new row at the same position and the old row is retired, so past attempts still show the questions they were marked on. This let the release go out without changing anyone's results.
- Fixed the same day: fraction answers from `solutionSpec` (18 templates, 935 questions) now accept an equal terminating decimal (`decimalOk`), as Pearson's "oe" does. Questions that tell the student to give a fraction (index values, mixed numbers) stay strict.

### Sprint 11 — a reason to come back today (2026-12-21) · done
- **GM-3 daily goal:** Casual 15, Regular 30 (default), Serious 50, Intense 80 XP (`daily-goal.ts`, `profiles.daily_goal_xp`, set only by the server). The attempt trigger adds each attempt's XP to `daily_xp` (one row per student per UTC day, like the streak). A ring next to the bell in the navbar; a card with the goal picker at the top of the profile; a "Daily goal met" notification from the before/after snapshots.
- **GM-4 results celebration:** each attempt stores `xp_awarded`; the results page counts it up, shows the streak and the daily goal ring, and shows confetti for full marks. It animates only within two minutes of submitting, never with reduced motion. Attempts from before GM-4 show their XP as unknown.
- **GM-5 topic crowns:** a crown per topic paper for the guided level (Easy, Medium bronze, Hard silver, Mastered gold) in the catalogue and the profile's Progress tab, and crown counts on the Overview (paid plans, like Guided mode).
- **Security fix on the way (2026-12-20, `lock_down_student_writes`):** students could write billing, profile and badge rows through the public API (a free paid plan via `user_subscriptions` or `activate_dummy_subscription`, their own XP, any badge); badges and challenge progress had RLS off. Students and visitors now have no direct writes anywhere, badges are private, and the billing helpers are server-only. Covered by `tests/integration/student-writes.test.ts`.

## Decisions

- 2026-12-25 · Maths only for now: every other subject is hidden, not deleted (`hidden-subjects.ts`). Full access is ৳199 paid once instead of ৳299 a month. A Level Chemistry leans too heavily on multiple choice (about half of its parts; real papers about a quarter of the marks) and needs rewriting before it's shown again.
- 2026-12-07 · Template approval delegated to Claude (owner: "you approve them"). Claude reviews each template against `docs/content-review.md`, fixes problems, approves only templates that pass, and logs reasons in the review log. The owner can still reject at `/admin/review`.
- 2026-12-05 · Work on `main`; no separate staging. Production is the staging environment until there are users (owner: "we have no users anyway"). The `restructure` branch was merged into `main`.

## Open decisions

- Weekly leagues (GM-6): replace the all-time leaderboard, or keep both?
- Streak reminder emails (GM-9) and friends (GM-10) for students who are mostly under 18: allowed, and on what terms (opt-in, parental consent)?
- The three paid tiers (Essential ৳149, Focus ৳249, Scholar ৳449) now give the same access; their set limits were never enforced. Keep one tier, or make them differ (e.g. by length)? (E14)
