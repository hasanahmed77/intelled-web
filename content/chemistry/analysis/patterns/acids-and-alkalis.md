# Pattern catalogue: Acids, alkalis and titrations (4CH1, spec 2H, 2I)

Written 2026-12-22 from the Pearson papers and mark schemes in `sources/chemistry/` (May 2023 – Jun 2026, Papers 1, 1R, 2 and 2R; examiner reports only for May 2023). Past-paper parts were found by keyword search and grouped by pattern, then the mark schemes read for how marks are given. Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

Examined on: Paper 1 and Paper 2. Statements marked C in the specification are set on Paper 2 only.

## Where Acids, alkalis and titrations appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May 2023 | P1 | Q2 (a) | 3 | AA2 |
| May 2023 | P1 | Q5 (a) | 4 | AA1 |
| May 2023 | P1R | Q1 (b) | 3 | AA1 |
| May 2023 | P1R | Q11 (d) | 4 | AA2 |
| May 2023 | P2 | Q4 (b,e,g) | 8 | AA1, AA3, AA2 |
| May 2023 | P2R | Q6 (e) | 3 | AA2 |
| Nov 2023 | P1 | Q7 (c) | 2 | AA1 |
| Nov 2023 | P2 | Q6 (b,c) | 8 | AA3, AA2 |
| May 2024 | P1 | Q6 (a) | 4 | AA1 |
| May 2024 | P2 | Q7 (b) | 4 | AA1 |
| May 2024 | P2R | Q5 (a,b) | 10 | AA3, AA2 |
| May 2024 | P2R | Q6 (b) | 4 | AA1, AA2 |
| Nov 2024 | P1 | Q2 (a) | 3 | AA1 |
| Nov 2024 | P1 | Q6 (a) | 4 | AA2 |
| Nov 2024 | P2 | Q4 (a) | 4 | AA1 |
| Nov 2024 | P2 | Q5 (a,b,c) | 13 | AA1, AA2, AA3 |
| Nov 2024 | P2 | Q7 (b) | 6 | AA2 |
| May 2025 | P1 | Q2 (c) | 4 | AA1 |
| May 2025 | P1 | Q7 (a,d) | 4 | AA2 |
| May 2025 | P2 | Q5 (b,c,d) | 11 | AA1, AA3 |
| May 2025 | P2R | Q6 (b) | 4 | AA1, AA2, AA3 |
| Nov 2025 | P1 | Q7 (b,c) | 10 | AA2 |
| Nov 2025 | P2 | Q1 (a,b) | 6 | AA3 |
| Nov 2025 | P2 | Q3 (d) | 4 | AA1 |
| Jun 2026 | P1 | Q9 (a) | 5 | AA2 |
| Jun 2026 | P2 | Q2 (b,c,d,e) | 13 | AA3, AA1 |
| Jun 2026 | P2 | Q4 (b) | 3 | AA1 |
| Jun 2026 | P2R | Q7 (c) | 5 | AA1, AA2, AA3 |

Not found: May 2024 P1R; May 2025 P1R; Jun 2026 P1R. Marks are the parts' marks; a question can mix topics.

## Patterns

### AA1 · Indicators and pH
- **Setup:** Solutions tested with indicators.
- **Asked:** Give colours in acid and alkali; classify by pH; strength from pH.
- **Marks:** B1 per colour.
- **Answer type:** `tick-table`; `choice`.
- **Common mistakes:** Phenolphthalein pink in acid.
- **Difficulty:**
  - Easy: one indicator
  - Medium: table of indicators
  - Hard: pH and strength

### AA2 · Acids, alkalis and neutralisation
- **Setup:** Acids and alkalis in solution.
- **Asked:** Identify ions; write the ionic equation for neutralisation; what alkalis do to acids.
- **Marks:** B1 each; equation M1 M2.
- **Answer type:** needed: `chem-equation` (ionic); `choice`.
- **Common mistakes:** H− ions; OH+.
- **Difficulty:**
  - Easy: ions
  - Medium: neutralisation
  - Hard: ionic equation

### AA3 · Titration (C)
- **Setup:** An acid–alkali titration with a table of burette readings.
- **Asked:** Describe the method; calculate titres and the mean of concordant ones; use the result in a calculation.
- **Marks:** Method points; titre B1; mean B1 (concordant only).
- **Answer type:** `written`; `order`; `number`.
- **Common mistakes:** Including rough titre in the mean.
- **Difficulty:**
  - Easy: readings to titre
  - Medium: mean of concordant
  - Hard: method

## What this means for the build

1. Needed: `chem-equation` (ionic).
2. Typical marks: Paper 1, Paper 2 questions on this topic are usually 1–6 mark parts inside a longer question.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 2H Indicators, pH, acids and alkalis (2.28–2.32) | AA1, AA2 |
| 2I Acid–alkali titration (2.33C) | AA3 |

## Templates (2026-12-22)

`content/chemistry/templates/p<n>/acids-and-alkalis/` (shared logic in `content/chemistry/lib/acids-and-alkalis.ts`): AA1–AA2 on both papers, AA3 on Paper 2.

**Diagram questions (C-7, `release: 2`):** `burette-readings` (paper 2).

**Skipped:** nothing.
