# Pattern catalogue: The trapezium rule (YMA01 P2, spec 2L)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WMA12: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where The trapezium rule appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | P2 | Q5 | 6 | TZ1, TZ2 |
| Oct 2025 | P2 | Q3(b) | 5 | TZ1, TZ2 |
| Jan 2026 | P2 | Q2 | 6 | TZ1, TZ3, TZ2 |
| June 2026 | P2 | Q5 | 7 | TZ1, TZ3 |

Every sitting: 5–7 marks.

## Patterns

### TZ1 · Apply the trapezium rule to a table
- **Setup:** a table of x and y values (equal strips) for a curve.
- **Asked:** the estimate to a given accuracy.
- **Marks:** B1 h, M1 the bracket {y₀ + yₙ + 2(…)}, A1.
- **Answer type:** `number` with dp accuracy.
- **Common mistakes:** h as the number of strips; ends doubled.
- **Difficulty:**
  - Easy: 4 strips
  - Medium: 6 strips, h a decimal
  - Hard: compute the y values from the function first

### TZ2 · Use the estimate for a related integral
- **Setup:** the estimate from TZ1.
- **Asked:** estimate ∫ of a related function (k·f, f + c, f over a shifted interval).
- **Marks:** M1 linear relationship, A1.
- **Answer type:** `number`.
- **Common mistakes:** adding c instead of c × interval width.
- **Difficulty:**
  - Easy: k × the integral
  - Medium: add a constant
  - Hard: combine with an exact integral

### TZ3 · Over or underestimate, and improving accuracy
- **Setup:** the shape of the curve.
- **Asked:** state and explain over/under, or how to improve accuracy.
- **Marks:** B1.
- **Answer type:** `choice` (overestimate / underestimate; more strips).
- **Common mistakes:** saying "more decimal places".
- **Difficulty:** single level.

## What this means for the build

1. All types exist.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 2L The trapezium rule (8.3) | TZ1, TZ2, TZ3 |
