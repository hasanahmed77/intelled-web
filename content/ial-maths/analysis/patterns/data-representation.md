# Pattern catalogue: Representing data (YMA01 S1, spec 5A, 5B, 5E)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WST01: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Representing data appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | S1 | Q3(a) | 1 | DR4 |
| May/June 2025 | S1 | Q5(a)(b)(e)(f) | 7 | DR1, DR3 |
| Oct 2025 | S1 | Q2 | 9 | DR2, DR3 |
| Oct 2025 | S1 | Q5(a) | 2 | DR1 |
| Jan 2026 | S1 | Q1 | 9 | DR2 |
| June 2026 | S1 | Q3(a)(e) | 4 | DR1, DR3 |

Not found: none.

## Patterns

### DR1 · Histograms: frequency density and bar sizes
- **Setup:** a grouped frequency table and one bar's dimensions
- **Asked:** the width and height of another bar, or a frequency between two values
- **Marks:** M1 frequency ∝ area (scale factor), A1 A1
- **Answer type:** `number` boxes
- **Common mistakes:** using frequency as height; unequal widths ignored
- **Difficulty:**
  - Easy: equal widths
  - Medium: unequal widths with a scale
  - Hard: an estimate across part classes

### DR2 · Quartiles, outliers and box plots
- **Setup:** a stem and leaf diagram or summarised data, an outlier rule (Q3 + 1.5 × IQR)
- **Asked:** Q1, Q2, Q3, IQR, the outlier limits and which values are outliers; draw a box plot
- **Marks:** B1 B1 quartiles, M1 A1 limits, B1 outliers; box plot B1 B1 B1
- **Answer type:** `number`; `set` of outliers; box plot drawing needed: box plot input (M-9 family)
- **Common mistakes:** quartile positions for n = 31; whiskers drawn to outliers
- **Difficulty:**
  - Easy: quartiles from ordered data
  - Medium: outlier limits
  - Hard: effect of changes on the box plot (`choice`)

### DR3 · Skewness and choosing a model
- **Setup:** quartiles or mean/median/mode, or a box plot
- **Asked:** describe the skew with a reason; is a Normal model suitable
- **Marks:** B1 skew, B1 reason
- **Answer type:** `choice` (positive/negative/symmetric) + `choice` for the reason; `written` only if a free explanation is wanted
- **Common mistakes:** Q3 − Q2 vs Q2 − Q1 compared the wrong way
- **Difficulty:**
  - Easy: from quartiles
  - Medium: from mean and median
  - Hard: comment on a Normal model

### DR4 · Statistical models
- **Setup:** the idea of a model
- **Asked:** a reason models are used, or a limitation
- **Marks:** B1
- **Answer type:** `choice` / `written`
- **Common mistakes:** vague answers ('easier')
- **Difficulty:**
  - Easy: reason
  - Medium: limitation
  - Hard: refining a model

## What this means for the build

1. needed: box plot drawing input (M-9 family) — values are asked meanwhile.
2. `written` (M-12) for an interpretation that has no fixed set of options.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 5A Mathematical models in probability and statistics (1.1) | DR4 |
| 5B Histograms, stem and leaf diagrams and box plots (2.1) | DR1, DR2 |
| 5E Skewness and outliers (2.4) | DR2, DR3 |
