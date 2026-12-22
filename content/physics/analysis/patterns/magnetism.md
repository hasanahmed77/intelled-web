# Pattern catalogue: Magnetism and electromagnetism (4PH1, spec 6A–6C)

Written 2026-12-15 from the Pearson papers and mark schemes in `sources/physics/` (Jan 2023 – Jun 2026; examiner reports only for May 2023). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Magnetism and electromagnetism appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Jan 2023 | P1 | Q2 (a–c) | 4 | MG2 (label poles), MG1 (why steel), MG2 (how the lines show a uniform field) |
| Jan 2023 | P1R | Q11 | 11 | MG3 (compass needles near a wire; draw the field; reverse current), force arrow on a wire, induction by moving a wire |
| Jan 2023 | P2 | Q6 | 8 | MG3 (draw the field around a wire; method to show it), MG5 (two parallel wires attract) |
| May 2023 | P1R | Q4 | 10 | MG1 (multiple choice: not magnetic), MG2 (draw field of a bar magnet), MG1 (steel), force on a wire: arrow and two changes |
| May 2023 | P2R | Q6 | 12 | MG3 (why a wire has a field), electromagnet strength practical: safety, mean to sf, plot, best fit, comment on a prediction |
| May 2024 | P1 | Q6 | 8 | MG2 (field arrows), MG1 (multiple choice: attracted), MG2 (strength from line spacing), MG1 (induced magnetism; soft iron) |
| May 2024 | P2 | Q6 | 7 | MG4 (build an electromagnet), MG5 (force on a moving proton: direction, circular path) |
| May 2024 | P2R | Q8 (b) | 3 | MG5 (field direction from a proton's path; stronger field) |
| Nov 2024 | P1 | Q5 (a) | 2 | MG2 (draw a uniform field between poles) |
| May 2025 | P1R | Q2 | 7 | MG2 (draw a uniform field and label poles), MG1 (induced poles; whether a block stays magnetised) |
| Nov 2025 | P1 | Q6 (a) | 7 | MG2 (complete field lines, label poles; method with plotting compasses), MG1 (soft material) |
| Nov 2025 | P2 | Q5 (a) | 3 | MG3 (field line of a solenoid; which end is north) |
| Jun 2026 | P1R | Q2 | 6 | MG2 (neutral point between like poles), compass, MG1 (multiple choice: no force at rest; steel stays magnetised) |
| Jun 2026 | P2 | Q3 | 9 | MG4 (build an electromagnet), MG1 (which end of a bar is north), MG2 (draw four field lines) |

Not found: Jan 2023 P2R; May 2023 P1, P2; Nov 2023 P1, P2; May 2024 P1R; Nov 2024 P2; May 2025 P1, P2, P2R; Jun 2026 P1, P2R. **Most sittings, 3–12 marks; a third of the marks are drawing field lines.**

## Patterns

### MG1 · Magnetic materials and induced magnetism
- **Asked:** which materials are magnetic (iron, steel, nickel, cobalt); hard vs soft magnetic materials (steel keeps its magnetism, iron loses it); induced poles in a nearby bar; deduce which end is north.
- **Marks:** B1 per idea; multiple choice B1.
- **Answer type:** multiple choice (M-13); `written`; `text` (name a material); labelling poles needed (M-9 or a word-choice label, M-15).
- **Common mistakes:** "all metals are magnetic"; hard/soft as physical hardness.
- **Difficulty:** Easy–Medium.

### MG2 · Field patterns
- **Setup:** a bar magnet, two opposite poles facing (uniform field), like poles (neutral point), an electromagnet and a bar.
- **Asked:** draw field lines with arrows (N to S); label poles; show a uniform field (parallel, equally spaced); explain field strength from line spacing; method with iron filings or plotting compasses.
- **Marks:** shape B1, arrows B1, no crossing B1; method points.
- **Answer type:** drawing field lines needed (M-9); `written` for the method and explanations.
- **Common mistakes:** lines crossing; arrows S to N; lines not touching the poles.
- **Difficulty:** Easy arrows, Medium uniform field, Hard combined fields.

### MG3 · Field of a current
- **Setup:** a straight wire with compasses, a solenoid with current directions.
- **Asked:** why the compasses turn; draw circular field lines with direction (right-hand grip); what happens when current reverses; which end of a solenoid is north.
- **Marks:** concentric circles B1, direction B1; reasoning.
- **Answer type:** `written`; drawing needed (M-9); `text` (north end).
- **Difficulty:** Medium.

### MG4 · Electromagnets
- **Asked:** describe the construction (coil of insulated wire around an iron core, connected to a supply); how to make it stronger; an investigation of strength vs current (mean, plot, line of best fit, comment on a prediction).
- **Marks:** points from a labelled diagram or text.
- **Answer type:** `written`; `number` (mean, sf); plotting needed (M-18).
- **Difficulty:** Medium–Hard.

### MG5 · Force on a moving charge (P)
- **Setup:** a proton moving through a field into the page; two parallel current-carrying wires.
- **Asked:** direction of the force (left-hand rule); why the path is circular (force at right angles to velocity); why velocity changes but speed doesn't; effect of a stronger field; why parallel wires attract.
- **Marks:** direction B1; chain of points.
- **Answer type:** `text` (direction from a fixed list: up/down/left/right/into/out of the page) — word choice (M-15); `written`.
- **Difficulty:** Hard.

## What this means for the build

1. **Markable now:** `written`, `text`, `number`.
2. Needed: **M-9** drawing field lines and labelling poles: the largest share of this topic's non-written marks.
3. Needed: **M-13** multiple choice; **M-15** choosing a direction or a pole; **M-18** plotting.
4. Needed: **C-6** physics diagrams: magnets, compasses, wires and solenoids with current symbols (⊙, ⊗).
5. **Typical marks:** 3–12.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 6A Units (6.1) | MG4 |
| 6B Magnets, magnetic materials and field patterns (6.2–6.7) | MG1, MG2 |
| 6C Magnetic effect of a current: electromagnets and field patterns, force on a moving charge (6.8–6.11P) | MG3, MG4, MG5 |

## Templates (2026-12-22)

`content/physics/templates/p<n>/magnetism/` (shared logic in `content/physics/lib/magnetism.ts`): MG1 and MG2 on both papers; MG3–MG5 are Physics-only (6.9P–6.11P), Paper 2 only.

**Skipped:** drawing field lines and labelling poles (MG2, MG3: M-9), plotting electromagnet results (MG4: M-18).
