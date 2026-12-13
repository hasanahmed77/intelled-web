# Pattern catalogue: Surds (4PM1, spec 1C–1D)

Written 2026-12-13 from the Pearson papers, mark schemes and examiner reports in `sources/further-pure/` (Nov 2023 – Nov 2026). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Surds appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Nov 2023 | P1 | Q1 | 4 | S2 (area of a right triangle with surd sides) |
| Nov 2023 | P2 | Q1 | 5 | S4 (discriminant inequality, k in exact form) |
| May 2024 | P1R | Q1 | 4 | S3 (linear inequality with surd coefficients) |
| May 2025 | P1R | Q1 | 3 | S1 |
| May 2025 | P2 | Q3 | 5 | S1 (a, b, c primes) |
| Nov 2025 | P2 | Q6 (i) | 2 | S1 inside a geometric series (ratio as (p + √3)/q) |
| May 2026 | P2 | Q2 | 4 | S2 (height of a triangle from a surd area and base) |
| May 2026 | P2R | Q3 (ii) | 3 | S1 (A, B primes) |
| Nov 2026 | P1 | Q4 | 11 | S3, S4 (rectangle with perimeter and area conditions, no calculator) |

Not found: Nov 2024 P1/P2, May 2024 P1/P2/P2R, May 2025 P1/P2R, Nov 2025 P1, May 2026 P1/P1R.

**Usually the first question of a paper (3–5 marks), "without a calculator, show your working".** Surds also turn up as the exact form of answers elsewhere (discriminant ranges, exact lengths, geometric ratios).

## Patterns

### S1 · Rationalise and write in a given form
- **Setup:** a fraction with a surd denominator, e.g. (p + q√5)/(r − s√5), or a sum like a/√b + …; "where a, b, c are integers/primes".
- **Asked:** the value in the form (a + b√c)/d or a + b√c; usually "find a, b and c".
- **Marks:** M1 multiply by the conjugate, M1 expand numerator and denominator (allow one slip), A1 (A1) cao. No calculator.
- **Answer type:** separate `number` boxes for a, b, c (as Pearson asks), or `exact` with `form: "a+b√c"` when the answer has no denominator.
- **Common mistakes:** wrong conjugate sign; (√5)² taken as 5 in the numerator but 25 in the denominator; not simplifying √12 → 2√3.
- **Difficulty:**
  - Easy: k/(a + √b), answer a + b√c
  - Medium: (p + q√b)/(r + s√b), denominator not 1 after rationalising
  - Hard: surds to simplify first (√50, √18) and a prime denominator c in the form

### S2 · A length or area with surds
- **Setup:** a right triangle or rectangle with surd lengths; the area or another length given as a surd expression.
- **Asked:** a missing length as a + b√c (or (a√b − c)/d).
- **Marks:** M1 the area equation, M1 rearrange to a quotient, M1 rationalise, A1. 4 marks.
- **Answer type:** `number` boxes for the constants in the form, or `exact` with `form`.
- **Common mistakes:** dropping the ½ in the triangle area; rationalising only the numerator.
- **Difficulty:**
  - Easy: rectangle area ÷ length, one surd
  - Medium: triangle (½ base × height), conjugate needed
  - Hard: two surds (√2 and √3) in the result

### S3 · An inequality or equation with surd coefficients
- **Setup:** a linear inequality like √50·x − √18 > 6x + 5 (or perimeter/area conditions on a rectangle with sides x − 1 and x − 3).
- **Asked:** solve, answer exact with a rationalised denominator; or the set of x as a < x < b + √c.
- **Marks:** M1 collect x terms, M1 simplify surds, M1 rationalise, A1 (inequality direction kept). The rectangle version adds a quadratic inequality (M1 critical values, A1 region).
- **Answer type:** `inequality` (exact values with surds).
- **Common mistakes:** dividing by a negative surd expression without reversing the inequality; not simplifying √50 to 5√2.
- **Difficulty:**
  - Easy: one surd coefficient, positive
  - Medium: surds on both sides, result rationalised
  - Hard: combined with a quadratic inequality (two conditions, the overlap as the answer)

### S4 · An exact range from a discriminant
- **Setup:** a quadratic with k in two coefficients; real unequal (or no real) roots.
- **Asked:** the set of k in exact simplified surd form.
- **Marks:** M1 b² − 4ac > 0 (or < 0), M1 critical values by the formula, A1 surds simplified, M1 A1 the correct region.
- **Answer type:** `inequality` with exact surd end points (e.g. −4√3/3 < k < 4√3/3, k ≠ 0 when it matters).
- **Common mistakes:** choosing outside instead of inside; leaving √48 unsimplified.
- **Difficulty:**
  - Easy: critical values are whole numbers
  - Medium: surd critical values
  - Hard: k also in the x² coefficient (k ≠ 0 to state)

## What this means for the build

1. **Markable with the current engine:** separate `number` boxes for a, b, c; `exact` with `form: "a+b√c"`; `inequality` with surd end points (check that the inequality type accepts exact surd values like 4√3/3 and its equivalents 4/√3).
2. Method marks need working boxes (conjugate product, the expanded numerator).
3. These are "no calculator" questions on a calculator paper; our questions say so, and the answer forms make a calculator decimal useless.
4. **Typical marks:** 3–5, sometimes inside a longer question.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 1C Simple manipulation of surds | S1, S2, S3, S4 |
| 1D Rationalising the denominator | S1, S2, S3 |
