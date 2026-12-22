# Pattern catalogue: Chemical tests (4CH1, spec 2L)

Written 2026-12-22 from the Pearson papers and mark schemes in `sources/chemistry/` (May 2023 – Jun 2026, Papers 1, 1R, 2 and 2R; examiner reports only for May 2023). Past-paper parts were found by keyword search and grouped by pattern, then the mark schemes read for how marks are given. Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

Examined on: Paper 1 and Paper 2. Statements marked C in the specification are set on Paper 2 only.

## Where Chemical tests appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May 2023 | P1 | Q2 (b) | 2 | CT1, CT3 |
| May 2023 | P1R | Q7 (a) | 2 | CT1 |
| May 2023 | P2 | Q5 (a,d) | 6 | CT3, CT1 |
| May 2023 | P2R | Q6 (b) | 3 | CT1 |
| Nov 2023 | P1 | Q6 (a) | 1 | CT1 |
| Nov 2023 | P2 | Q6 (d) | 3 | CT3 |
| Nov 2023 | P2 | Q7 (c) | 4 | CT1 |
| May 2024 | P1 | Q1 (b) | 2 | CT1 |
| May 2024 | P1 | Q6 (b) | 3 | CT2 |
| May 2024 | P2R | Q5 (c) | 4 | CT3 |
| Nov 2024 | P1 | Q2 (a) | 3 | CT1 |
| Nov 2024 | P1 | Q5 (a) | 1 | CT1 |
| Nov 2024 | P2 | Q2 (c) | 2 | CT3 |
| May 2025 | P1 | Q2 (d) | 1 | CT2 |
| May 2025 | P1 | Q6 (d) | 2 | CT2 |
| May 2025 | P2 | Q6 (a) | 2 | CT1 |
| Jun 2026 | P1 | Q1 (d) | 6 | CT1, CT3 |
| Jun 2026 | P1 | Q3 (c) | 1 | CT1 |
| Jun 2026 | P1 | Q7 | 7 | CT3 |
| Jun 2026 | P1 | Q9 (c) | 4 | CT3 |
| Jun 2026 | P2 | Q4 (a,b) | 4 | CT2, CT1 |

Not found: May 2024 P1R; May 2024 P2; May 2025 P1R; May 2025 P2R; Nov 2025 P1; Nov 2025 P2; Jun 2026 P1R; Jun 2026 P2R. Marks are the parts' marks; a question can mix topics.

## Patterns

### CT1 · Gas tests
- **Setup:** Hydrogen, oxygen, carbon dioxide, ammonia, chlorine.
- **Asked:** Describe the test and result.
- **Marks:** M1 test, M2 result (dependent).
- **Answer type:** `match`; `written`.
- **Common mistakes:** 'Lit splint relights'.
- **Difficulty:**
  - Easy: match gas and test
  - Medium: test and result
  - Hard: identify from results

### CT2 · Flame tests and cation tests
- **Setup:** Unknown salts.
- **Asked:** Describe a flame test; give colours; give precipitate colours with NaOH; identify the cation.
- **Marks:** B1 each; method points.
- **Answer type:** `tick-table`; `written`.
- **Common mistakes:** Copper flame 'green' vs blue-green accepted; iron(II)/(III) swapped.
- **Difficulty:**
  - Easy: flame colours
  - Medium: precipitates
  - Hard: identify from several tests

### CT3 · Anion tests and water tests
- **Setup:** Halides, sulfate, carbonate; water purity.
- **Asked:** Describe tests and results; why acid is added first; test for water and its purity.
- **Marks:** B1 each.
- **Answer type:** `tick-table`; `written`.
- **Common mistakes:** Using sulfuric acid before barium chloride.
- **Difficulty:**
  - Easy: results
  - Medium: method
  - Hard: identify a salt from both tests

## What this means for the build

1. Nothing new: the existing answer types cover every pattern.
1. Typical marks: Paper 1, Paper 2 questions on this topic are usually 1–6 mark parts inside a longer question.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 2L Tests for gases, ions and water (2.44–2.50) | CT1, CT2, CT3 |

## Templates (2026-12-22)

`content/chemistry/templates/p<n>/chemical-tests/` (shared logic in `content/chemistry/lib/chemical-tests.ts`): CT1–CT3 on both papers.
