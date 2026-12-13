# Pattern catalogue: Graphs of functions (4MB1, spec 4J–4K)

Written 2026-12-09 from the Pearson papers, mark schemes and examiner reports in `sources/maths-b/`. Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Graphs of functions appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| 2024-11 | 2 | 10 | 11 | G1 (table for a cubic), G2 (plot), G3 (tangent gradient, range 15–23), G4 (a horizontal line, the x-range where the cubic is below it) |
| 2025-05 | 1 | 14 | 2 | G3 (a tangent to a speed–time curve) |
| 2025-05 | 2 | 10(c)–(e) | 6 | G1, G2, G4 (a straight line to solve a related cubic) |
| 2025-05 | 2R | 12(d)–(g) | 9 | G1, G2, G4 (a line to solve a related cubic), G3 |
| 2025-11 | 2 | 9 | 11+ | G1, G2, G3, G5 (roots read from the graph), G4 (a line for a rearranged rational equation, x-range) |
| 2026-05 | 2 | 10 | 8+ | G4 (the line for a quadratic equation), G1 (table for a function with 1/x² terms), G2, G5 (intersections of two curves, the line through them) |

Not found: every other Paper 1 (graph work is on Paper 2), 2026-05 P2R, 2026-11 P2 (functions question instead).

## Patterns

### G1 · Complete a table of values
- **Setup:** a function of the spec's form (at least three of A, B, C, D, E, F zero: cubic, quadratic, k/x, k/x²) and a table with some y values missing.
- **Asked:** the missing values (to 1 d.p. where needed).
- **Marks:** B3 all (B2 three, B1 two) or B2/B1.
- **Answer type:** number per missing cell (we mark one per value); dp accuracy.
- **Common mistakes:** sign errors cubing negatives; order of operations with 1/x²; rounding.

### G2 · Plot and draw the curve
- **Setup:** the completed table.
- **Asked:** plot and join with a smooth curve (B3).
- **Answer type:** a drawing; not markable here. We show the drawn curve for the later parts.

### G3 · Gradient from a tangent
- **Setup:** the curve drawn.
- **Asked:** an estimate of the gradient at x = a by drawing a tangent.
- **Marks:** M1 a tangent touching at x = a, A1 a value in a wide range (about the true gradient ± 4, scaled to the graph).
- **Answer type:** number with a range (we accept the true derivative ± a tolerance that matches Pearson's ranges).
- **Common mistakes:** a chord instead of a tangent; reading scales wrongly; sign of the gradient.

### G4 · Solve an equation using a line
- **Setup:** the curve y = f(x) drawn; an equation that rearranges to f(x) = mx + c.
- **Asked:** the line to draw (sometimes implicit) and the solutions or the x-range of an inequality, to 1 d.p.
- **Marks:** M1 the correct line drawn (y = mx + c), A1 per solution (±0.1–0.2).
- **Answer type:** expression for the line (y = …), numbers with a range for each solution; an inequality for x-ranges (we use solutions as numbers).
- **Common mistakes:** drawing y = 0 or the wrong line (the rearrangement's sign); reading only one intersection.

### G5 · Read roots and intersections
- **Setup:** the curve (and a second curve or a line).
- **Asked:** estimates of the roots of f(x) = 0 or the intersections; the line through two intersections.
- **Marks:** B1 per value (±0.1).
- **Answer type:** numbers with ranges; set.

## What this means for the build

1. `renderGraph` needs a grid step (y values reach ±20 or more): grid lines and labels every 2, 5 or 10 units, and curves sampled finely. Add `step` per axis.
2. Range answers use `accuracy: { kind: "range", min, max }`.
3. G2 (drawing) can't be marked; the diagram shows the curve already drawn.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 4J Graphs and graphical solution of equations | G1, G2, G4, G5 |
| 4K Gradients by drawing tangents | G3 |
