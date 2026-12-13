# Pattern catalogue: Vectors (4MB1, spec 8A–8I)

Written 2026-12-09 from the Pearson papers, mark schemes and examiner reports in `sources/maths-b/`. Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Vectors appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| 2024-11 | 2 | 7 | 9 | V3, V4 (vectors in a and b; intersection by comparing coefficients) |
| 2025-05 | 1 | 25 | 8 | V3, V4 (paths in a and b; parallel lines) |
| 2025-05 | 1R | 15 | 4 | V2 (a vector parallel to another with a given magnitude) |
| 2025-05 | 2R | 10 | 7 | V3, V4 |
| 2025-11 | 1 | 26 | 8 | V3, V4 (quadrilateral; point dividing a side in a ratio; parallel) |
| 2026-05 | 1R | 25 | 5 | V2 (parallel vectors and magnitude, exact coordinates) |
| 2026-05 | 2 | 12 | 10 | V3, V4 (collinearity) |
| 2026-05 | 2R | 9 | 9 | V3, V4 ("using a vector method") |
| 2026-11 | 2 | 12 | 13 | V3, V4 (parallel; position vectors of an intersection) |

Not found: 2024-11 P1, 2025-05 P2, 2025-11 P2, 2026-05 P1, 2026-11 P1. Column-vector arithmetic (V1) appears inside these and in transformation questions.

## Patterns

### V1 · Column vectors and magnitude
- **Setup:** two column vectors, or the position vectors of two points.
- **Asked:** a combination such as 2p − 3q; a vector between points; the magnitude (exact on Paper 1, 3 s.f. on Paper 2); a midpoint.
- **Marks:** B1, or M1 A1.
- **Answer type:** matrix (column vector); exact surd or number.
- **Common mistakes:** a − b instead of b − a for AB; sign errors squaring negatives.

### V2 · Parallel vectors with a given length
- **Setup:** AC is parallel to OB (same or opposite direction) and its length is given.
- **Asked:** |OB|, the scale factor, then OC.
- **Marks:** M1 the multiple, M1 AC, A1.
- **Answer type:** number; matrix (column vector).
- **Common mistakes:** the wrong direction; adding to O instead of A.

### V3 · Paths in terms of a and b
- **Setup:** a triangle or quadrilateral with sides given as multiples of a and b; a point divides a line in a ratio.
- **Asked:** vectors along paths, then OP for the dividing point.
- **Marks:** B1 / M1 A1; ft their earlier vectors.
- **Answer type:** expression in a and b (linear, so checked by sampling).
- **Common mistakes:** m/n instead of m/(m + n); reversed directions.

### V4 · Parallel, collinear and intersecting
- **Setup:** a vector parallel to OP with one unknown coefficient; two lines crossing.
- **Asked:** the unknown; OX by writing it two ways (λ, μ) and comparing coefficients.
- **Marks:** M1 each expression, M1 equate and solve, A1 A1.
- **Answer type:** number; expression; working box for λ (exact fraction).
- **"Show that" parts** (collinear, parallel) are asked as "find the multiple" because a proof can't be marked.

## What this means for the build
- `lib/vectors.ts`: exact fraction combinations of a and b for expressions and LaTeX (bold letters).
- Column vectors are 2 × 1 matrix answers (`matSpec`).
- Typical marks: 4–8 on Paper 1; 7–13 on Paper 2.

## Spec coverage

| Spec | Patterns |
|---|---|
| 8A, 8B, 8C | V1, V3 |
| 8D | V2, V4 |
| 8E, 8G, 8H | V1, V3 |
| 8F | V1, V2 |
| 8I | V3, V4 |
