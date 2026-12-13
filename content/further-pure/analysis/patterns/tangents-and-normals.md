# Pattern catalogue: Tangents and normals (4PM1, spec 9F)

Written 2026-12-13 from the Pearson papers, mark schemes and examiner reports in `sources/further-pure/` (Nov 2023 – Nov 2026). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Tangents and normals appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Nov 2023 | P2 | Q5 | 12 | TN2 (normal to a quadratic), area (calculus-applications) |
| May 2024 | P1 | Q7 | 12 | TN2, TN3 (where the normal meets again) |
| May 2024 | P2R | Q7 | 14 | TN2 (rational curve), TN3 |
| Nov 2024 | P2 | Q3 | 5 | TN1 (gradient of the tangent) |
| May 2025 | P1R | Q8 | 15 | TN4 (a given line is a tangent; a perpendicular tangent) |
| May 2025 | P1R | Q9 | 9 | TN2 (normal gradient exact) |
| May 2025 | P2 | Q10 (d)(e) | 10 | TN1, TN4 (parallel tangent elsewhere) |
| May 2025 | P2R | Q11 | 12 | TN2 (exponential) |
| Nov 2025 | P2 | Q10 (a) | 5 | TN1 (tangent with prime/integer constants) |
| May 2026 | P1R | Q4 (c) | 4 | TN1 (integer form) |
| May 2026 | P2 | Q9 | 16 | TN4 (constants from a given normal) |
| May 2026 | P2R | Q8 | 16 | TN2 (normal to a circle) |

Not found: Nov 2023 P1, May 2024 P1R/P2, Nov 2024 P1, May 2025 P1, Nov 2025 P1, May 2026 P1, Nov 2026 P1.

## Patterns

### TN1 · Tangent at a point
- **Setup:** a curve y = f(x) (polynomial, rational, root, exponential), an x value.
- **Asked:** the gradient (exact); the tangent's equation (y = mx + c or integer form).
- **Marks:** M1 differentiate, M1 substitute, A1 gradient, M1 line through the point, A1 form.
- **Answer type:** `exact` / `number`; `equation` (integer coefficients when asked).
- **Common mistakes:** y-coordinate from f′ instead of f.
- **Difficulty:**
  - Easy: polynomial
  - Medium: product, quotient or chain rule
  - Hard: e terms, exact gradient

### TN2 · Normal at a point
- **Setup:** as TN1.
- **Asked:** the normal's equation (given form).
- **Marks:** as TN1 plus M1 −1/m.
- **Answer type:** `equation`.
- **Common mistakes:** −m or 1/m.
- **Difficulty:** as TN1.

### TN3 · Where a tangent or normal meets the curve again
- **Setup:** the line from TN1/TN2.
- **Asked:** the other intersection point; area of the region between them (calculus-applications CA2).
- **Marks:** M1 equate, M1 solve (one root known), A1 coordinates.
- **Answer type:** `tuple`.
- **Common mistakes:** re-finding the known point only.
- **Difficulty:**
  - Easy: quadratic curve
  - Medium: cubic (known double root)
  - Hard: rational curve

### TN4 · Conditions: a given line is a tangent; parallel or perpendicular tangents; constants from a normal
- **Setup:** a curve and a line (or a curve with unknown p, q).
- **Asked:** show the line is a tangent (equal roots, or gradient and point both match); the point where the tangent is parallel/perpendicular to a given one; the constants.
- **Marks:** M1 f′(x) = m, M1 solve, A1 x, M1 A1 the line or constants.
- **Answer type:** `number`, `tuple`, `equation`.
- **Common mistakes:** only matching the gradient, not the point.
- **Difficulty:**
  - Easy: point where the gradient is m
  - Medium: parallel tangent elsewhere on a curve
  - Hard: unknown constants from a given normal

## What this means for the build

1. **Markable now:** `equation`, `tuple`, `number`, `exact`.
2. Needed: **M-11 integer-coefficients check on `equation`** (see coordinate-geometry).
3. **Typical marks:** 5–16.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 9F Tangents and normals to a curve | TN1, TN2, TN3, TN4 |
