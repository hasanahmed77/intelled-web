# Pattern catalogue: Linear programming (regions and an objective) (4PM1, spec 3E)

Written 2026-12-13 from the Pearson papers, mark schemes and examiner reports in `sources/further-pure/` (Nov 2023 – Nov 2026). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Linear programming appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Nov 2023 | P2 | Q4 | 8 | LP1, LP2, LP3 (greatest and least of P) |
| Nov 2024 | P1 | Q1 | 7 | LP1, LP2, LP3 |
| May 2025 | P1 | Q4 | 8 | LP1, LP2, LP3 |
| Nov 2025 | P1 | Q5 | 8 | LP1, LP2, LP3 |
| May 2026 | P2 | Q5 | 7 | LP1, LP2, LP3 |
| May 2026 | P2R | Q4 | 7 | LP1, LP2, LP3 (greatest only; one boundary x = −2) |

Not found: Nov 2023 P1, May 2024 (all), Nov 2024 P2, May 2025 P1R/P2/P2R, Nov 2025 P2, May 2026 P1/P1R, Nov 2026 P1.

**Almost every sitting, 7–8 marks, always the same three parts.** Three lines (in mixed forms like 3y = 18 − x, y − 3x + 8 = 0) are drawn on a printed grid, the triangle (or quadrilateral) R between them is shaded, then an objective P = ax + by is maximised and minimised over R.

## Patterns

### LP1 · Draw the boundary lines
- **Setup:** three (sometimes two plus x = k) lines given in different arrangements.
- **Asked:** draw them on the grid.
- **Marks:** B1 B1 B1 (one per line, drawn accurately, ±half a square).
- **Answer type:** needs drawing (M-9). Until then: ask for the two axis intercepts of a line (`tuple` points) or skip the drawing marks.
- **Common mistakes:** gradient sign when the line isn't in y = form; lines drawn too short to show the region.
- **Difficulty:**
  - Easy: lines in y = mx + c form
  - Medium: ax + by = c form
  - Hard: rearranged with constants on both sides, one vertical line

### LP2 · Shade the region R
- **Setup:** the three inequalities (≤ / ≥ mixed).
- **Asked:** show R by shading.
- **Marks:** B1ft (the correct region for their lines).
- **Answer type:** needs drawing (M-9). Until then: the vertices of R as a `set` of `tuple` points (the same thing LP3's method uses), or the inequality defining one side (`inequality` in x and y, as in Maths B I4).
- **Common mistakes:** shading the wanted side instead of the unwanted one is accepted if labelled; picking the wrong side of a line given as ax + by ≥ c with b negative.
- **Difficulty:**
  - Easy: a triangle with whole-number vertices
  - Medium: one vertex with fractions
  - Hard: two fractional vertices

### LP3 · Greatest and least value of an objective
- **Setup:** P = ax + by (coefficients may be negative) over all points of R.
- **Asked:** the greatest value of P, the least value (exact fractions; sometimes "points with integer coordinates").
- **Marks:** M1 find the vertices (solve pairs of lines), A1 vertices, dM1 evaluate P at the vertices (or a sliding line), A1 greatest, A1 least.
- **Answer type:** two `number` boxes (exact fractions accepted, `decimalOk` style), with a working `set` box for the vertices (`final` rule with method).
- **Common mistakes:** reading vertices off the graph instead of solving (loses accuracy); evaluating P at a non-vertex point; swapping greatest and least when b is negative.
- **Difficulty:**
  - Easy: integer vertices, P with positive coefficients
  - Medium: fractional vertices
  - Hard: P with a negative coefficient; integer-point version

## What this means for the build

1. Needed: **M-9 drawing input** (lines and a shaded region on a grid) for LP1–LP2. That is 4 of the 7–8 marks.
2. Until M-9: templates ask for the vertices of R and the greatest/least P (markable now with `set` of `tuple` and `number`). The question gives the region's inequalities in words and a figure of the lines (renderFigure), so students practise the part that carries the method marks.
3. **Typical marks:** 7–8, nearly every sitting.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 3E Linear inequalities in two variables, shown graphically | LP1, LP2, LP3 |
