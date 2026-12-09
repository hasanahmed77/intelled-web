# Pattern catalogue: Coordinates and straight-line graphs (4MB1, spec 4H–4I)

Written 2026-12-09 from the Pearson papers, mark schemes and examiner reports in `sources/maths-b/`. Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Coordinates and straight-line graphs appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| 2024-11 | 1 | 9 | 3 | L3 (line drawn on a grid; the parallel line through a given point, y = mx + c) |
| 2024-11 | 1 | 25 | 6 | L4 (coordinates of intersection points, a triangle's area from coordinates; with SE3) |
| 2025-11 | 1 | 12 | 3 | L2 (equation through two points, negative fractional gradient) |
| 2026-05 | 1R | 4 | 3 | L2 (through the two intercepts) |
| 2026-05 | 1R | 10 | 3 | L5 (equations of lines read from a grid; with I4) |
| 2026-05 | 2 | 6(d) | 3 | L2 (through two intersection points read from graphs) |

Also used inside other topics: midpoints and lengths in vectors and circle questions; gradients of tangents in graphs-of-functions (4J).

Not found as its own question: 2025-05 P1, 2025-05 P1R, 2025-05 P2, 2025-05 P2R, 2025-11 P2, 2026-05 P2R, 2026-11 P1, 2026-11 P2.

## Patterns

### L1 · Gradient
- **Setup:** two points, or a line drawn on a grid.
- **Asked:** the gradient.
- **Marks:** M1 (change in y)/(change in x), A1 (oe, fraction or decimal).
- **Answer type:** number or exact.
- **Common mistakes:** a positive gradient for a line going down; x over y; mixing coordinates from different points.

### L2 · Equation of a line through two points
- **Setup:** two points (sometimes the intercepts, or intersection points from an earlier part).
- **Asked:** the equation in the form y = mx + c.
- **Marks:** M1 gradient, M1 substituting a point (or y − y₁ = m(x − x₁)), A1 y = mx + c (the answer must start "y =").
- **Answer type:** expression for the right-hand side of y = …; working boxes for the gradient.
- **Common mistakes:** sign of the gradient; c from the wrong substitution; answer not in the form y = ….
- **Difficulty:** Easy: whole-number gradient. Medium: negative or fractional gradient. Hard: fractional gradient and intercept.

### L3 · Parallel lines
- **Setup:** a line given by its equation (or drawn on a grid) and a point.
- **Asked:** the equation of the parallel line through the point.
- **Marks:** M1 the gradient of the given line (from a rearranged equation or the grid), M1 substitution, A1.
- **Answer type:** expression (y = …).
- **Common mistakes:** a perpendicular line; using a point from the first line; (x, y) swapped when substituting.

### L4 · Coordinates: midpoints, lengths, areas
- **Setup:** two or three points.
- **Asked:** the midpoint; the length of a segment (exact surd or 3 s.f.); the area of a right-angled or axis-aligned triangle.
- **Marks:** B1 midpoint (B1 each coordinate); M1 A1 length; M1 A1 area.
- **Answer type:** tuple, irrational/exact or number (3 s.f.).

### L5 · Gradient and intercept from an equation
- **Setup:** an equation such as ax + by = c.
- **Asked:** the gradient, the y-intercept, or where it crosses the x-axis.
- **Marks:** B1 each.
- **Answer type:** number or exact; tuple for coordinates.
- **Common mistakes:** reading a as the gradient without rearranging; the intercept's sign.

## What this means for the build

1. "y = mx + c" answers are expression boxes labelled "\(y =\)" (equivalent forms accepted: Pearson accepts oe forms of y = …).
2. Lines on a grid use `renderGraph` (built for inequalities).
3. No new answer types.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 4H Rectangular Cartesian coordinates | L4 |
| 4I y = mx + c: gradient and intercept | L1, L2, L3, L5 |
