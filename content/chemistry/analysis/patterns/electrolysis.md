# Pattern catalogue: Electrolysis (4CH1, spec 1N)

Written 2026-12-22 from the Pearson papers and mark schemes in `sources/chemistry/` (May 2023 – Jun 2026, Papers 1, 1R, 2 and 2R; examiner reports only for May 2023). Past-paper parts were found by keyword search and grouped by pattern, then the mark schemes read for how marks are given. Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

Examined on: Paper 2 (Paper 2 only: every point is a C statement).

## Where Electrolysis appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May 2023 | P2 | Q5 (b,c,d) | 8 | EL1, EL3, EL2 |
| May 2023 | P2R | Q5 (d) | 1 | EL1, EL2 |
| Nov 2023 | P2 | Q7 (b,c) | 6 | EL1, EL2, EL3 |
| May 2024 | P2 | Q6 (c,d) | 8 | EL1, EL3 |
| May 2024 | P2R | Q6 (a,b) | 11 | EL1, EL2, EL3 |
| Nov 2024 | P2 | Q2 (b) | 2 | EL3 |
| May 2025 | P2 | Q3 (e) | 2 | EL1 |
| Nov 2025 | P2 | Q3 (d) | 4 | EL1, EL2 |
| Jun 2026 | P2 | Q3 (b,c) | 12 | EL1 |
| Jun 2026 | P2R | Q2 (b) | 3 | EL1 |

Not found: May 2025 P2R. Marks are the parts' marks; a question can mix topics.

## Patterns

### EL1 · Electrolysis products (C)
- **Setup:** Molten or aqueous electrolytes with inert electrodes.
- **Asked:** Predict products at each electrode; observations; explain why solids don't conduct.
- **Marks:** B1 per product; observations B1.
- **Answer type:** `choice`/`text`; `tick-table`; `written`.
- **Common mistakes:** Hydrogen at the anode; metal from aqueous reactive-metal salts.
- **Difficulty:**
  - Easy: molten binary
  - Medium: aqueous with a less reactive metal
  - Hard: aqueous with a reactive metal or halide

### EL2 · Half-equations (C)
- **Setup:** An electrode reaction.
- **Asked:** Write the half-equation; say whether it is oxidation or reduction.
- **Marks:** M1 species, M2 balanced with electrons.
- **Answer type:** needed: `chem-equation` (ionic, electrons).
- **Common mistakes:** Electrons on the wrong side; unbalanced charge.
- **Difficulty:**
  - Easy: metal deposited
  - Medium: halogen formed
  - Hard: oxygen from hydroxide

### EL3 · Electrolysis practical (C)
- **Setup:** Electrolysis of aqueous solutions in the lab.
- **Asked:** Describe the method; tests for the gases.
- **Marks:** Method points B1.
- **Answer type:** `written`; `order`.
- **Common mistakes:** No test for gases.
- **Difficulty:**
  - Easy: name apparatus
  - Medium: order the steps
  - Hard: method and tests

## What this means for the build

1. Needed: `chem-equation` (ionic, electrons).
2. Typical marks: Paper 2 questions on this topic are usually 1–6 mark parts inside a longer question.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 1N Electrolysis (1.55C–1.60C) | EL1, EL2, EL3 |

## Templates (2026-12-22)

`content/chemistry/templates/p2/electrolysis/` (shared logic in `content/chemistry/lib/electrolysis.ts`): EL1–EL3, Paper 2 only.

**Diagram questions (C-7, `release: 2`):** `electrolysis-cell` (paper 2).

**Skipped:** writing labels on the apparatus (M-9); its parts are lettered and named instead.
