# Pattern catalogue: Straight lines (YMA01 P1, spec 1I)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WMA11: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Straight lines appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | P1 | Q5 | 7 | SL2, SL3 |
| Jan 2026 | P1 | Q4 | 9 | SL1, SL2, SL4 |
| June 2026 | P1 | Q2 | 6 | SL2, SL4 |

Not found as its own question: Oct 2025 (a normal line in differentiation).

## Patterns

### SL1 · Line through two points in the form ax + by + c = 0
- **Setup:** two points with integer coordinates.
- **Asked:** the equation with integer a, b, c.
- **Marks:** M1 gradient, M1 a correct line form, A1 integer form.
- **Answer type:** `equation` with `integerCoefficients`.
- **Common mistakes:** gradient upside down; not clearing fractions (2020 report: integer form most often lost).
- **Difficulty:**
  - Easy: positive gradient integer
  - Medium: fractional gradient
  - Hard: negative fractional gradient, points in different quadrants

### SL2 · Perpendicular or parallel line through a point
- **Setup:** a line given in any form and a point (often the midpoint or where it meets another line).
- **Asked:** the equation of the perpendicular (parallel) line.
- **Marks:** B1 the new gradient −1/m, M1 line through the point, A1 required form.
- **Answer type:** `equation` (with `integerCoefficients` when asked).
- **Common mistakes:** using −m or 1/m.
- **Difficulty:**
  - Easy: through the origin
  - Medium: through a given point
  - Hard: through a point found first (midpoint, intersection)

### SL3 · Intersection of two lines and distances
- **Setup:** two lines.
- **Asked:** the point of intersection, then a distance (to the origin, between points) as a simplified surd.
- **Marks:** M1 solving simultaneously, A1 point, M1 Pythagoras, A1 simplified surd.
- **Answer type:** `tuple` of `exact`; `exact` with `simplestSurd` for distance.
- **Common mistakes:** surd not simplified.
- **Difficulty:**
  - Easy: integer point
  - Medium: fractional point
  - Hard: shortest distance from a line to the origin

### SL4 · Area of a triangle formed by lines and axes
- **Setup:** two lines meeting each other and the axes.
- **Asked:** the area of the triangle.
- **Marks:** M1 the vertices, M1 area method, A1.
- **Answer type:** `number` (or `exact`).
- **Common mistakes:** using a non-perpendicular height.
- **Difficulty:**
  - Easy: right angle at the origin
  - Medium: base on the y-axis
  - Hard: right angle at the intersection (use the two side lengths)

## What this means for the build

1. All types exist.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 1I Straight lines, parallel and perpendicular lines (2.1, 2.2) | SL1, SL2, SL3, SL4 |
