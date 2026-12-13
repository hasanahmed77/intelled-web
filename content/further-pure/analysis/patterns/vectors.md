# Pattern catalogue: Vectors (4PM1, spec 7A–7F)

Written 2026-12-13 from the Pearson papers, mark schemes and examiner reports in `sources/further-pure/` (Nov 2023 – Nov 2026). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Vectors appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Nov 2023 | P2 | Q11 | 9 | VE1, VE4 (collinear point, ratio MN : NA) |
| May 2024 | P1R | Q8 | 11 | VE1, VE3 (trapezium), VE4 |
| May 2024 | P2 | Q10 | 11 | VE3 (parallelogram), VE4 (find AE as Xa + Yb) |
| May 2024 | P2R | Q3 | 6 | VE2 (i, j: unknown from a magnitude, unit vector) |
| Nov 2024 | P2 | Q8 | 12 | VE1, VE2 (|a| = |b| = 1, exact magnitude), VE5 (area), VE4 |
| May 2025 | P1R | Q6 | 9 | VE2 (two values of p from |AB|, unit vector), VE1 (point dividing OB) |
| May 2025 | P2 | Q8 | 11 | VE1, VE4 |
| May 2025 | P2R | Q1 | 4 | VE3 (parallelogram) |
| Nov 2025 | P2 | Q9 | 16 | VE3 (trapezium), VE2 (unit vector), VE4 (ratio), VE5 (area ratio) |
| May 2026 | P2 | Q10 | 17 | VE2 (p from |AB|), VE3, VE4, VE5 |
| May 2026 | P2R | Q9 | 10 | VE3 (collinear), VE5 (area ratio) |

Not found: Nov 2023 P1, May 2024 P1, Nov 2024 P1, May 2025 P1, Nov 2025 P1, May 2026 P1/P1R, Nov 2026 P1. **Vectors is almost always on Paper 2, one long question (9–17 marks), often the last.**

**Notation note:** when Pearson says |a| = |b| = 1 and a, b are perpendicular, a and b act as i and j, so magnitudes are √(x² + y²) of the coefficients.

## Patterns

### VE1 · Express a vector in terms of a and b
- **Setup:** a figure (triangle, quadrilateral) with some sides as vectors; midpoints or a point dividing a line in a ratio.
- **Asked:** a vector such as MA, CB, OC as a simplified expression.
- **Marks:** M1 a correct route, A1 simplified.
- **Answer type:** `expression` in a and b (or p and q), linear, checked by sampling.
- **Common mistakes:** direction (AB = b − a, not a − b); ratio applied to the wrong part (OC : CB = 2 : 3 means OC = 2/5 OB).
- **Difficulty:**
  - Easy: one step (AB from OA and OB)
  - Medium: a midpoint or ratio
  - Hard: a route through three vectors with a ratio

### VE2 · Magnitudes and unit vectors
- **Setup:** vectors in i, j (or a, b with |a| = |b| = 1 perpendicular), possibly with an unknown component.
- **Asked:** |v| exactly; an unknown from a given magnitude (often two values, one rejected by a sign condition); a unit vector parallel to v.
- **Marks:** M1 Pythagoras on components, M1 form and solve the quadratic, A1; M1 divide by the magnitude, A1.
- **Answer type:** `exact` (surd magnitude), `number` / `set` (the unknown), `expression` in a and b (or i, j) for the unit vector.
- **Common mistakes:** squaring only one component; unit vector not divided by the magnitude.
- **Difficulty:**
  - Easy: |v| for given components
  - Medium: unit vector
  - Hard: unknown from a magnitude (quadratic, choose by condition)

### VE3 · Prove a property of a figure (parallel, parallelogram, trapezium, collinear)
- **Setup:** three or four position or side vectors.
- **Asked:** show the quadrilateral is a parallelogram or trapezium, or three points are collinear.
- **Marks:** M1 find the relevant vectors, A1, M1 one a multiple of the other, A1 conclusion (shared point for collinear).
- **Answer type:** the "show" is marked through the vectors found (`expression` boxes) and the scalar multiple (`number`), e.g. "BC = k × AD: k = ?".
- **Common mistakes:** concluding parallel without the scalar; missing the common point for collinearity.
- **Difficulty:**
  - Easy: collinear with a whole-number multiple
  - Medium: parallelogram (two pairs)
  - Hard: trapezium with a fractional multiple and an unknown found first

### VE4 · A point where two lines meet, and ratios
- **Setup:** N on OB with M, N, A collinear; or the diagonals meet at X.
- **Asked:** the ratio MN : NA (or AX : XC), or the vector to the point as Xa + Yb.
- **Marks:** M1 two routes with λ and μ, M1 equate coefficients of a and b, M1 solve, A1 λ, μ, A1 ratio.
- **Answer type:** two `number` boxes for the ratio in simplest form, or `expression` for the vector; working boxes for λ and μ.
- **Common mistakes:** one route not using the parameter correctly; ratio given as a fraction of the whole.
- **Difficulty:**
  - Easy: the point given by a ratio, find a vector to it
  - Medium: intersection of a line and a side
  - Hard: intersection of two diagonals/lines with two parameters

### VE5 · Areas from vectors
- **Setup:** a, b perpendicular unit vectors (so lengths are known), or ratios of lines from VE4.
- **Asked:** the area of a triangle; a ratio of areas (triangle : trapezium) in simplest form.
- **Marks:** M1 lengths or heights from the vectors, M1 area formula, A1; ratio M1 A1.
- **Answer type:** `number` (area, exact); two `number` boxes or one `number` K for a ratio.
- **Common mistakes:** using the vector expressions as lengths when a, b aren't perpendicular units; ratio of lengths used for ratio of areas without squaring (similar triangles).
- **Difficulty:**
  - Easy: right triangle area from perpendicular unit vectors
  - Medium: a triangle area from a ratio of sides
  - Hard: area ratio across a trapezium

## What this means for the build

1. **Markable now:** `expression` (linear in a and b, as in Maths B vectors), `exact`, `number` boxes for ratios.
2. Needed: **C-5** arrowheads on figure segments (vector directions); `renderFigure` draws plain segments only.
3. **Typical marks:** 9–17, mostly Paper 2.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 7A Adding, subtracting and scaling coplanar vectors | VE1, VE3 |
| 7B Components and resolved parts of a vector | VE2 |
| 7C Magnitude of a vector | VE2, VE5 |
| 7D Position vectors | VE1, VE2, VE3 |
| 7E Unit vectors | VE2 |
| 7F Vectors and simple properties of geometrical figures | VE3, VE4, VE5 |
