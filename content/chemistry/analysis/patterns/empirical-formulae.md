# Pattern catalogue: Empirical and molecular formulae (4CH1, spec 1I)

Written 2026-12-22 from the Pearson papers and mark schemes in `sources/chemistry/` (May 2023 – Jun 2026, Papers 1, 1R, 2 and 2R; examiner reports only for May 2023). Past-paper parts were found by keyword search and grouped by pattern, then the mark schemes read for how marks are given. Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

Examined on: Paper 1 and Paper 2. Statements marked C in the specification are set on Paper 2 only.

## Where Empirical and molecular formulae appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May 2023 | P1 | Q4 (b,c) | 10 | EF1 |
| May 2023 | P2 | Q3 (d) | 4 | EF1 |
| May 2023 | P2R | Q5 (d) | 1 | EF2 |
| Nov 2023 | P1 | Q5 (e) | 6 | EF1 |
| Nov 2023 | P1 | Q9 (b) | 6 | EF2 |
| May 2024 | P1 | Q4 (a) | 4 | EF1 |
| May 2024 | P2 | Q6 (c) | 6 | EF2 |
| Nov 2024 | P1 | Q11 (b) | 4 | EF1 |
| May 2025 | P1 | Q9 (b) | 3 | EF1 |
| May 2025 | P1R | Q11 (b) | 6 | EF2 |
| Nov 2025 | P1 | Q9 (a,c) | 8 | EF1 |
| Jun 2026 | P1 | Q4 (b) | 3 | EF1 |
| Jun 2026 | P1R | Q8 (a) | 4 | EF1 |
| Jun 2026 | P2R | Q6 (a) | 4 | EF1 |

Not found: May 2023 P1R; Nov 2023 P2; May 2024 P1R; May 2024 P2R; Nov 2024 P2; May 2025 P2; May 2025 P2R; Nov 2025 P2; Jun 2026 P2. Marks are the parts' marks; a question can mix topics.

## Patterns

### EF1 · Empirical formula from masses or percentages
- **Setup:** Masses or percentages of each element in a compound.
- **Asked:** Calculate the empirical formula; then the molecular formula from Mr.
- **Marks:** M1 ÷ Ar, M2 ÷ smallest, A1 formula; molecular: M1 Mr of empirical, A1.
- **Answer type:** needed: `chem-formula` (`composition` match); `number` working boxes.
- **Common mistakes:** Dividing by atomic number; rounding 1.5 to 2.
- **Difficulty:**
  - Easy: two elements
  - Medium: three elements
  - Hard: with molecular formula

### EF2 · Formula of a metal oxide by combustion
- **Setup:** Masses of crucible, metal and oxide from an experiment.
- **Asked:** Calculate the masses of metal and oxygen and the formula; explain lifting the lid and heating to constant mass.
- **Marks:** Masses B1; formula M1 M2 A1; method points B1.
- **Answer type:** needed: `chem-formula`; `number`; `written`.
- **Common mistakes:** Forgetting the crucible mass.
- **Difficulty:**
  - Easy: masses from readings
  - Medium: formula
  - Hard: method explanations

## What this means for the build

1. Needed: `chem-formula`.
2. Needed: `chem-formula` (`composition` match).
3. Typical marks: Paper 1, Paper 2 questions on this topic are usually 1–6 mark parts inside a longer question.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 1I Empirical and molecular formulae; formula of a metal oxide (1.31–1.33, 1.36) | EF1, EF2 |

## Templates (2026-12-22)

`content/chemistry/templates/p<n>/empirical-formulae/` (shared logic in `content/chemistry/lib/empirical-formulae.ts`): EF1–EF2 on both papers, on the `chem-formula` answer type (composition match).

**Skipped:** nothing.
