# Pattern catalogue: Matrix transformations (4MB1, spec 5F, 5G, 8L)

Written 2026-12-09 from the Pearson papers, mark schemes and examiner reports in `sources/maths-b/`. Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Matrix transformations appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| 2024-11 | 2 | 11(c)–(f) | 9 | MT4 (draw an image under a matrix), MT2, MT3 (a product of matrices with an unknown; the inverse of a given matrix) |
| 2025-05 | 2 | 10(d) | 6 | MT4 (draw the image under a matrix), MT5 (an unknown from the determinant of a combined matrix) |
| 2025-11 | 2 | 9 | 3 | MT4 (the image under a given matrix) |
| 2026-05 | 1 | 14 | 3 | MT1, MT3 (the matrix of a reflection followed by an enlargement) |
| 2026-05 | 1R | 21 | 4 | MT3 (the matrix that maps the final shape back to the first: an inverse of a product) |
| 2026-11 | 2 | 6(e) | 2 | MT1, MT3 (the matrix of a combined transformation found from the shapes) |

Not found: 2024-11 P1, 2025-05 P1, 2025-05 P1R, 2025-11 P1, 2026-05 P2, 2026-05 P2R, 2026-11 P1.

## Patterns

### MT1 · The matrix of a transformation
- **Setup:** a reflection in an axis or y = ±x, a rotation of 90°, 180° or 270° about O, or an enlargement centre O.
- **Asked:** its 2 × 2 matrix (found from the images of (1, 0) and (0, 1)).
- **Marks:** B2 (B1 one column correct).
- **Answer type:** matrix.
- **Common mistakes:** clockwise and anticlockwise rotations swapped; the columns written as rows.

### MT2 · Describe the transformation of a matrix
- **Setup:** a standard matrix.
- **Asked:** describe fully the single transformation.
- **Marks:** B1 the type, B1 the details (line, angle and direction, centre, scale factor).
- **Answer type:** we split it into boxes: the type (text), then the line (equation), the angle (number) and direction (text), or the scale factor (number).

### MT3 · Combinations and inverses
- **Setup:** two transformations, or two matrices M then N.
- **Asked:** the single matrix (N M: the second on the left); the matrix that maps back (the inverse of the product).
- **Marks:** M1 the order, M1 the product or inverse, A1.
- **Answer type:** matrix.
- **Common mistakes:** MN instead of NM; inverting only one matrix.

### MT4 · Images of points
- **Setup:** a shape's vertices and a matrix.
- **Asked:** draw the image (we ask for the image coordinates); find an original point from an image (the inverse).
- **Marks:** M1 a correct product for one vertex, A1 all.
- **Answer type:** tuple per vertex.

### MT5 · Determinant as an area factor
- **Setup:** a shape and a matrix (or a product of matrices with an unknown).
- **Asked:** the area of the image (|det| × area); an unknown from det P = det N × det M.
- **Marks:** M1 the determinant, A1.
- **Answer type:** number.

## What this means for the build

1. Drawing images is replaced by giving the image coordinates.
2. "Describe fully" becomes a type box (text with a short accept list) and detail boxes.
3. No diagrams needed for these parts.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 5F Transformations with 2 × 2 matrices | MT1, MT2, MT4 |
| 5G Combinations (AB is B then A) | MT3 |
| 8L Multiplying a vector by a matrix; the matrix of a transformation | MT1, MT4, MT5 |
