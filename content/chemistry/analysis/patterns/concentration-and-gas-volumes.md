# Pattern catalogue: Concentration and gas volumes (4CH1, spec 1J)

Written 2026-12-22 from the Pearson papers and mark schemes in `sources/chemistry/` (May 2023 – Jun 2026, Papers 1, 1R, 2 and 2R; examiner reports only for May 2023). Past-paper parts were found by keyword search and grouped by pattern, then the mark schemes read for how marks are given. Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

Examined on: Paper 2 (Paper 2 only: every point is a C statement).

## Where Concentration and gas volumes appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May 2023 | P2 | Q4 (e) | 4 | CG1 |
| May 2023 | P2 | Q7 (d) | 4 | CG2 |
| May 2023 | P2R | Q6 (d,e) | 7 | CG2, CG1 |
| Nov 2023 | P2 | Q6 (c) | 5 | CG1, CG2 |
| May 2024 | P2 | Q6 (b) | 3 | CG1 |
| May 2024 | P2R | Q6 (a) | 7 | CG2 |
| Nov 2024 | P2 | Q4 (b) | 3 | CG2 |
| Nov 2024 | P2 | Q7 (b) | 6 | CG1 |
| May 2025 | P2 | Q5 (d) | 7 | CG1 |
| May 2025 | P2 | Q6 (c) | 4 | CG2 |
| May 2025 | P2R | Q4 (a) | 7 | CG2 |
| May 2025 | P2R | Q6 (b) | 4 | CG1 |
| Nov 2025 | P2 | Q3 (c) | 2 | CG2 |
| Nov 2025 | P2 | Q5 (b) | 4 | CG1, CG2 |
| Jun 2026 | P2 | Q3 (c) | 7 | CG2 |
| Jun 2026 | P2 | Q4 (c) | 6 | CG1 |
| Jun 2026 | P2R | Q6 (c) | 3 | CG2 |

Not found: none (every sitting has a question on this topic). Marks are the parts' marks; a question can mix topics.

## Patterns

### CG1 · Concentration
- **Setup:** A solution's volume (cm³) and moles or mass of solute.
- **Asked:** Calculate concentration in mol/dm³ or g/dm³; moles from concentration and volume.
- **Marks:** M1 volume in dm³, M2 moles ÷ volume, A1.
- **Answer type:** `number` with units (cm³ → dm³).
- **Common mistakes:** Not dividing cm³ by 1000.
- **Difficulty:**
  - Easy: mol/dm³ from moles and dm³
  - Medium: with cm³
  - Hard: g/dm³ conversion

### CG2 · Molar gas volume
- **Setup:** A reaction producing a gas at room temperature and pressure (24 dm³/mol).
- **Asked:** Calculate a gas volume from moles or masses and the reverse.
- **Marks:** M1 moles, M2 × 24 (or 24 000 cm³), A1.
- **Answer type:** `number` with units.
- **Common mistakes:** Using 22.4; cm³/dm³ mix-ups.
- **Difficulty:**
  - Easy: moles to volume
  - Medium: mass to volume
  - Hard: from an equation with a ratio

## What this means for the build

1. Nothing new: the existing answer types cover every pattern.
1. Typical marks: Paper 2 questions on this topic are usually 1–6 mark parts inside a longer question.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 1J Concentration and molar gas volume (1.34C, 1.35C) | CG1, CG2 |

## Templates (2026-12-22)

`content/chemistry/templates/p2/concentration-and-gas-volumes/` (shared logic in `content/chemistry/lib/concentration-and-gas-volumes.ts`): CG1 and CG2, Paper 2 only.

**Skipped:** titration calculations are in acids-and-alkalis (AA3).
