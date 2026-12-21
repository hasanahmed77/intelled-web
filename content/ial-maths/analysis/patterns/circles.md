# Pattern catalogue: Circles (YMA01 P2, spec 2C)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WMA12: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Circles appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | P2 | Q2 | 7 | CI2, CI4 |
| Oct 2025 | P2 | Q6 | 9 | CI2, CI3 |
| Jan 2026 | P2 | Q5 | 6 | CI1, CI3 |
| June 2026 | P2 | Q8(a) | 3 | CI1 |

Every sitting: one circle question.

## Patterns

### CI1 · Centre and radius from the expanded equation
- **Setup:** x² + y² + 2gx + 2fy + c = 0.
- **Asked:** centre and radius.
- **Marks:** M1 completing the square, A1 centre, A1 radius (exact).
- **Answer type:** `tuple` for the centre, `exact` for the radius.
- **Common mistakes:** centre with the same signs as the coefficients; halving incorrectly with odd coefficients.
- **Difficulty:**
  - Easy: even coefficients
  - Medium: an odd coefficient (half values)
  - Hard: surd radius

### CI2 · Equation from a diameter
- **Setup:** the ends of a diameter.
- **Asked:** the equation of the circle.
- **Marks:** M1 midpoint, M1 radius from half the distance, A1 equation.
- **Answer type:** `equation` in x and y.
- **Common mistakes:** using the full diameter as radius.
- **Difficulty:**
  - Easy: integer centre and radius
  - Medium: r² not a square
  - Hard: centre found from a perpendicular bisector

### CI3 · Touching circles and distances
- **Setup:** two circles, one with an unknown radius or centre.
- **Asked:** the value for which they touch (internally or externally).
- **Marks:** M1 distance between centres, M1 sum/difference of radii, A1.
- **Answer type:** `exact` / `set` of `exact`.
- **Common mistakes:** only one of the two cases.
- **Difficulty:**
  - Easy: centre at origin, external touching
  - Medium: both cases
  - Hard: unknown in the centre's coordinate

### CI4 · Tangents, nearest points and circle properties
- **Setup:** a circle and a point on it, or a line.
- **Asked:** the tangent at a point, the nearest/farthest point from an axis, where a line meets the circle.
- **Marks:** M1 radius gradient, M1 perpendicular, A1 equation; or B1 B1 coordinates.
- **Answer type:** `equation`, `tuple` of `exact`.
- **Common mistakes:** the radius gradient used for the tangent.
- **Difficulty:**
  - Easy: point nearest an axis
  - Medium: tangent at a point
  - Hard: line–circle intersection with surds

## What this means for the build

1. All types exist.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 2C Circles and circle properties (3.1) | CI1, CI2, CI3, CI4 |
