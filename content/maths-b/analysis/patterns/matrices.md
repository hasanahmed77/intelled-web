# Pattern catalogue: Matrices (4MB1, spec 5A–5E)

Written 2026-12-09 from the Pearson papers, mark schemes and examiner reports in `sources/maths-b/`. Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Matrices appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| 2025-05 | 1 | 21 | 6 | MX2, MX4 (a product equation AB = C with an unknown entry; find B) |
| 2025-05 | 1R | 20 | 4 | MX4 (the inverse of a matrix with an unknown from its determinant) |
| 2025-11 | 1 | 11 | 3 | MX1 (a combination kA − B with algebraic entries) |
| 2026-05 | 2 | 3 | 5 | MX1, MX3 (5A − 3B; the determinant of a product gives an unknown) |
| 2026-11 | 2 | 2(b) | 3 | MX3 (a determinant equal to zero: a quadratic in x) |

Transformations by matrices (5F, 5G) are the matrix-transformations topic.

Not found (5A–5E): 2024-11 P1, 2024-11 P2, 2025-05 P2, 2025-11 P2, 2026-05 P1, 2026-05 P1R, 2026-05 P2R, 2026-11 P1.

## Patterns

### MX1 · Scalar multiples, sums and differences
- **Setup:** two 2 × 2 (or 2 × 3) matrices, some entries in terms of a letter.
- **Asked:** kA ± mB.
- **Marks:** B2 all four entries (B1 two or three correct).
- **Answer type:** matrix (entries number or expression).
- **Common mistakes:** sign errors subtracting; multiplying only the first row by k.

### MX2 · Products
- **Setup:** matrices of orders up to 3 × 3 that can be multiplied (2 × 2 by 2 × 1, 1 × 2 by 2 × 2, 2 × 3 by 3 × 2 …).
- **Asked:** the product; whether a product exists; the order of a product; an unknown from AB = C or AB = BA.
- **Marks:** M1 a correct row-by-column method (two entries), A1 all.
- **Answer type:** matrix; number for an unknown.
- **Common mistakes:** multiplying entry by entry; the order of the product (AB ≠ BA).

### MX3 · Determinants
- **Setup:** a 2 × 2 matrix with x in some entries.
- **Asked:** the determinant; x when the determinant is a given value or zero (a quadratic); det(AB) = det A × det B.
- **Marks:** M1 ad − bc, M1 an equation, A1 (both values).
- **Answer type:** number, expression, set.
- **Common mistakes:** ad + bc; (ad − bc) with the diagonals swapped.

### MX4 · Inverses and matrix equations
- **Setup:** a non-singular 2 × 2 matrix (whole or with an unknown).
- **Asked:** the inverse (fraction entries or 1/det outside); B from AB = C (B = A⁻¹C); the identity AA⁻¹ = I.
- **Marks:** M1 swapping/negating, M1 dividing by the determinant, A1.
- **Answer type:** matrix with exact (fraction) entries.
- **Common mistakes:** negating the wrong diagonal; multiplying by the determinant instead of dividing; C A⁻¹ instead of A⁻¹C.

### MX5 · Data in a matrix (5A)
- **Setup:** a small table of quantities (items bought by people) and prices.
- **Asked:** the matrices and their product (the totals).
- **Answer type:** matrix. Not seen in recent papers; written from the specification.

## What this means for the build

1. Matrix answers use `type: "matrix"` (the box already exists); entries are number, exact (fractions) or expression items.
2. Matrices in question text are inline LaTeX `pmatrix`.
3. No diagrams.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 5A Representing data by a matrix | MX5 |
| 5B Addition and multiplication | MX1, MX2 |
| 5C Multiplication by a scalar | MX1 |
| 5D Identity and zero matrices | MX4 (AA⁻¹ = I), MX2 |
| 5E Determinants and inverses of 2 × 2 matrices | MX3, MX4 |
