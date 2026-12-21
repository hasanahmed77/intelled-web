# Pattern catalogue: Correlation and regression (YMA01 S1, spec 5H–5I)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WST01: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Correlation and regression appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | S1 | Q3(b)–(h) | 13 | CR1, CR2, CR3 |
| Oct 2025 | S1 | Q1 | 11 | CR1, CR2, CR3 |
| Jan 2026 | S1 | Q2 | 11 | CR1, CR2, CR3 |
| June 2026 | S1 | Q5 | 10 | CR1, CR3 |
| June 2026 | S1 | Q7 | 7 | CR2, CR3 |

Every sitting: one or two regression questions, 10–17 marks.

## Patterns

### CR1 · Summary statistics and the PMCC
- **Setup:** Σx, Σy, Σx², Σy², Σxy, n
- **Asked:** Sxx, Syy, Sxy, r
- **Marks:** M1 A1 each S, M1 A1 r
- **Answer type:** `number` (sf / awrt)
- **Common mistakes:** Sxy = Σxy − ΣxΣy (no /n)
- **Difficulty:**
  - Easy: S values given
  - Medium: compute S values
  - Hard: coded variables

### CR2 · Least squares regression line
- **Setup:** the S values and means
- **Asked:** the line y = a + bx; estimates; which variable is response
- **Marks:** M1 b = Sxy/Sxx, M1 a, A1 line; B1 response
- **Answer type:** `equation` in the context letters; `number` estimates; `choice` for response variable
- **Common mistakes:** regressing the wrong way
- **Difficulty:**
  - Easy: line from given S values
  - Medium: from raw summaries
  - Hard: coded variables (linear change of variable)

### CR3 · Interpretation and reliability
- **Setup:** r, the line, two estimates
- **Asked:** interpret r and the gradient in context; which estimate is reliable (interpolation vs extrapolation)
- **Marks:** B1 B1
- **Answer type:** `choice` / `written` (in context)
- **Common mistakes:** describing a correlation as causation; extrapolation not mentioned
- **Difficulty:**
  - Easy: sign of r
  - Medium: gradient in context
  - Hard: reliability of an estimate

## What this means for the build

1. All types exist (`written` for interpretations in context where options won't do).

## Spec coverage

| Spec point | Patterns |
|---|---|
| 5H Scatter diagrams and least squares regression (4.1, 4.2) | CR2, CR3 |
| 5I The product moment correlation coefficient (4.3) | CR1, CR3 |
