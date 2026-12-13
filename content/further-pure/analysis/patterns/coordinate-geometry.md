# Pattern catalogue: Coordinate geometry (4PM1, spec 8A–8E)

Written 2026-12-13 from the Pearson papers, mark schemes and examiner reports in `sources/further-pure/` (Nov 2023 – Nov 2026). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Coordinate geometry appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Nov 2023 | P1 | Q4 | 9 | CG2 (unknowns from points on a line), CG3 (ratio point), CG4 (perpendicular, integer form) |
| May 2024 | P1 | Q6 | 16 | CG3, CG4, CG1 (exact length), CG5 (a point from a given area) |
| May 2024 | P1R | Q9 | 12 | CG2, CG3, CG5 (a point at a given distance on a perpendicular), area |
| May 2025 | P1 | Q2 | 13 | CG1 (isosceles), CG2, CG5 (a right angle fixes D) |
| May 2025 | P2R | Q2 | 10 | CG3, CG4 |
| Nov 2025 | P1 | Q10 | 17 | CG2, CG4, CG5 (distance and gradient fix a point), area of a quadrilateral |
| May 2026 | P1R | Q9 (b) | 5 | CG4 (angle between lines via tan(A − B)) |
| May 2026 | P2 | Q3 | 8 | CG3, CG4, CG1 |
| May 2026 | P2R | Q8 | 16 | CG2, CG4, CG1 (line tangent to a circle, normal, exact chord length) |

Not found: Nov 2023 P2, May 2024 P2/P2R, Nov 2024 P1/P2, May 2025 P1R/P2, Nov 2025 P2, May 2026 P1, Nov 2026 P1.

**One long question (8–17 marks) most sittings.** The chain is fixed: points, the line through them, a point dividing AB in a ratio, the perpendicular through it, then lengths and areas. Answers in "ax + by + c = 0 where a, b, c are integers" are common.

## Patterns

### CG1 · Distance and exact lengths
- **Setup:** two points (some with surds or unknowns).
- **Asked:** an exact length (surd, simplified); show a triangle is isosceles or right-angled.
- **Marks:** M1 Pythagoras, A1 simplified surd.
- **Answer type:** `exact` (simplified surd).
- **Common mistakes:** subtracting coordinates with sign errors; not simplifying √500 = 10√5.
- **Difficulty:**
  - Easy: whole-number result
  - Medium: surd to simplify
  - Hard: one point found first (an intersection)

### CG2 · Equation of a line through points; unknowns on a line
- **Setup:** two points, or a point and a line with unknown constants.
- **Asked:** the line's equation (y = mx + c, or ax + by + c = 0 with integers); the unknown constant(s).
- **Marks:** M1 gradient, M1 the equation, A1 the required form; M1 substitute a point, A1 unknown.
- **Answer type:** `equation` in x and y (integer-coefficient form when asked); `number`.
- **Common mistakes:** gradient upside down; the required form not given (fractions left in).
- **Difficulty:**
  - Easy: y = mx + c through two points
  - Medium: integer form, fractional gradient
  - Hard: two unknowns from two points

### CG3 · A point dividing a line in a ratio
- **Setup:** A and B; C on AB with AC : CB = m : n (internal).
- **Asked:** the coordinates of C.
- **Marks:** M1 A + m/(m + n)(B − A), A1.
- **Answer type:** `tuple` (exact fractions).
- **Common mistakes:** using m/n instead of m/(m + n); measuring from B.
- **Difficulty:**
  - Easy: midpoint or 1 : 1-like ratio
  - Medium: 3 : 2 with whole-number result
  - Hard: fractional coordinates

### CG4 · Perpendicular (or parallel) line through a point
- **Setup:** a line and a point on it (often from CG3).
- **Asked:** the perpendicular's equation in a given form; where it crosses an axis; the angle between two lines (Paper 1R uses tan(A − B)).
- **Marks:** M1 negative reciprocal gradient, M1 the equation, A1 form.
- **Answer type:** `equation` (integer coefficients when asked), `tuple`, `number` for an angle.
- **Common mistakes:** reciprocal without the sign change; using the wrong point.
- **Difficulty:**
  - Easy: perpendicular through a given point
  - Medium: through a ratio point, integer form
  - Hard: then a crossing point and a length

### CG5 · Find a point from a condition; areas
- **Setup:** a point (m, n) on a line, with a given distance, gradient, area of a triangle, or a right angle.
- **Asked:** m and n; the area of a triangle or quadrilateral (often using perpendicular sides, or the shoelace method).
- **Marks:** M1 the condition as an equation, M1 with the line's equation, M1 solve (a quadratic: reject one by a sign condition), A1 A1; area M1 A1.
- **Answer type:** `tuple` or two `number` boxes; `number` / `exact` area.
- **Common mistakes:** keeping the rejected root; area with the wrong height.
- **Difficulty:**
  - Easy: area of a right triangle with given vertices
  - Medium: a point at a given distance along a perpendicular
  - Hard: a point from an area, two roots, one rejected

## What this means for the build

1. **Markable now:** `equation`, `tuple`, `exact`, `number`.
2. Needed: **M-11 integer-coefficients check on `equation`** for "ax + by + c = 0 where a, b, c are integers" (same need as roots-of-quadratics RQ2). Today 2y − x − 17 = 0 and y − x/2 − 17/2 = 0 both pass.
3. The circle in May 2026 P2R (Q8) is the only circle in the series; we keep it as a Hard CG4/CG1 variant with the circle's equation given.
4. **Typical marks:** 8–17.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 8A The distance between two points | CG1, CG5 |
| 8B The point dividing a line in a given ratio | CG3 |
| 8C Gradient of a line through two points | CG2 |
| 8D The straight line and its equation | CG2, CG4 |
| 8E Parallel and perpendicular lines | CG4, CG5 |
