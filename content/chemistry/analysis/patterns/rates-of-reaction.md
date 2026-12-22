# Pattern catalogue: Rates of reaction (4CH1, spec 3C, 3D)

Written 2026-12-22 from the Pearson papers and mark schemes in `sources/chemistry/` (May 2023 – Jun 2026, Papers 1, 1R, 2 and 2R; examiner reports only for May 2023). Past-paper parts were found by keyword search and grouped by pattern, then the mark schemes read for how marks are given. Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

Examined on: Paper 1 and Paper 2. Statements marked C in the specification are set on Paper 2 only.

## Where Rates of reaction appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May 2023 | P1 | Q10 (b,c) | 8 | RR2, RR3 |
| May 2023 | P1R | Q6 (a,b,c) | 8 | RR1, RR3 |
| May 2023 | P2 | Q2 (c) | 4 | RR1 |
| May 2023 | P2 | Q3 (b) | 7 | RR1, RR2, RR3 |
| May 2023 | P2 | Q6 (a) | 3 | RR1, RR3 |
| May 2023 | P2 | Q7 (b) | 2 | RR3 |
| May 2023 | P2R | Q7 (a) | 7 | RR2, RR3 |
| Nov 2023 | P1 | Q3 (c) | 4 | RR3 |
| Nov 2023 | P1 | Q6 (d,e) | 7 | RR1, RR2, RR3 |
| Nov 2023 | P2 | Q5 (b) | 2 | RR3 |
| May 2024 | P1 | Q9 (b,c) | 9 | RR1, RR2 |
| May 2024 | P1R | Q7 (a,b) | 13 | RR1 |
| May 2024 | P1R | Q10 (a,b) | 6 | RR1, RR3 |
| May 2024 | P2 | Q3 (c) | 5 | RR2, RR3 |
| May 2024 | P2 | Q7 (c) | 7 | RR2, RR3 |
| May 2024 | P2R | Q7 (a) | 4 | RR2, RR3 |
| Nov 2024 | P1 | Q5 (b,c) | 10 | RR1, RR3 |
| Nov 2024 | P1 | Q8 (b,d) | 7 | RR1, RR2 |
| May 2025 | P1R | Q7 (b,c) | 12 | RR1 |
| May 2025 | P1R | Q9 (c) | 5 | RR2, RR3 |
| May 2025 | P2 | Q2 (d,e) | 9 | RR1, RR2, RR3 |
| Nov 2025 | P1 | Q7 (b) | 3 | RR1, RR2 |
| Nov 2025 | P2 | Q4 | 3 | RR2, RR3 |
| Nov 2025 | P2 | Q5 (c) | 5 | RR3 |
| Nov 2025 | P2 | Q6 (a) | 3 | RR2, RR3 |
| Jun 2026 | P1 | Q2 (b) | 6 | RR2, RR3 |
| Jun 2026 | P1 | Q3 (d,e) | 8 | RR3, RR1 |
| Jun 2026 | P1R | Q5 (b) | 8 | RR1, RR2 |
| Jun 2026 | P1R | Q7 (a) | 7 | RR1 |
| Jun 2026 | P1R | Q8 (b) | 6 | RR2, RR3 |
| Jun 2026 | P2 | Q5 (c,d) | 9 | RR3, RR1, RR2 |
| Jun 2026 | P2R | Q2 (b) | 3 | RR2, RR3 |
| Jun 2026 | P2R | Q7 (b) | 6 | RR1, RR2 |

Not found: Nov 2024 P2; May 2025 P1; May 2025 P2R. Marks are the parts' marks; a question can mix topics.

## Patterns

### RR1 · Measuring rate
- **Setup:** Marble chips and acid, magnesium and acid, thiosulfate cross.
- **Asked:** Describe a method; calculate a rate from data; identify variables.
- **Marks:** Method points; rate M1 A1 with units.
- **Answer type:** `written`; `number`; `tick-table`; needed: plotting graphs.
- **Common mistakes:** Not keeping volume constant.
- **Difficulty:**
  - Easy: variables
  - Medium: rate from data
  - Hard: method

### RR2 · Effects and collision theory
- **Setup:** Changing one condition.
- **Asked:** Describe and explain the effect using collision theory.
- **Marks:** Chains: more frequent collisions / more particles with energy ≥ activation energy.
- **Answer type:** `written`; `choice`.
- **Common mistakes:** 'More collisions' without 'per unit time'.
- **Difficulty:**
  - Easy: describe effect
  - Medium: explain one factor
  - Hard: explain temperature with energy

### RR3 · Catalysts
- **Setup:** Hydrogen peroxide with different solids.
- **Asked:** Define a catalyst; explain how it works; compare catalysts from data.
- **Marks:** B1 each.
- **Answer type:** `written`; `choice`.
- **Common mistakes:** 'Catalysts are used up'.
- **Difficulty:**
  - Easy: define
  - Medium: compare from data
  - Hard: explain pathway

## What this means for the build

1. Needed: plotting graphs.
2. Typical marks: Paper 1, Paper 2 questions on this topic are usually 1–6 mark parts inside a longer question.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 3C Rates of reaction and catalysts (3.9–3.13, 3.15, 3.16) | RR1, RR2, RR3 |
| 3D Reaction profile diagrams (3.14C) | RR3 |

## Templates (2026-12-22)

`content/chemistry/templates/p<n>/rates-of-reaction/` (shared logic in `content/chemistry/lib/rates-of-reaction.ts`): RR1–RR3 on both papers; the reaction profile question (3D) only on Paper 2.

**Diagram questions (C-7, `release: 2`):** `gas-syringe` (paper 1); `rate-comparison` (papers 1 and 2); `rate-curve` (papers 1 and 2); `reaction-profile` (paper 2).

**Skipped:** plotting results, drawing curves and tangents (M-18, M-9); curves and a drawn tangent are read instead.
