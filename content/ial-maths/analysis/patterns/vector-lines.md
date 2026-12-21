# Pattern catalogue: Vector lines and the scalar product (YMA01 P4, spec 4K)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WMA14: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Vector lines and the scalar product appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | P4 | Q6 | 7 | VL1, VL3 |
| Oct 2025 | P4 | Q5 | 7 | VL2 |
| Jan 2026 | P4 | Q6 | 9 | VL2, VL3 |
| June 2026 | P4 | Q2 | 6 | VL1, VL2 |

Not found: none.

## Patterns

### VL1 · Vector equation of a line
- **Setup:** two points or a point and direction
- **Asked:** r = a + λb; whether lines are parallel
- **Marks:** B1 B1
- **Answer type:** `tuple` for a and b (any point on the line is right: needed: a line answer type accepting any equivalent vector equation)
- **Common mistakes:** using a position vector as direction
- **Difficulty:**
  - Easy: through two points
  - Medium: parallel check
  - Hard: explain why not parallel

### VL2 · Intersection of two lines
- **Setup:** two lines with an unknown
- **Asked:** λ, μ, the unknown and the point
- **Marks:** M1 equate components, M1 solve, A1, A1 point
- **Answer type:** `number`, `tuple`
- **Common mistakes:** solving with only two components and not checking
- **Difficulty:**
  - Easy: given lines
  - Medium: one unknown
  - Hard: skew test

### VL3 · Angle between lines, foot of perpendicular
- **Setup:** a line and a point
- **Asked:** acute angle, closest point, distance
- **Marks:** M1 scalar product, A1; M1 (p − a).d = 0, A1
- **Answer type:** `number`, `tuple`, `exact`
- **Common mistakes:** obtuse angle given
- **Difficulty:**
  - Easy: angle
  - Medium: foot of perpendicular
  - Hard: then a distance

## What this means for the build

1. needed: a vector line answer type that accepts any point and any parallel direction (r = a + λb is not unique); until then ask for the direction (any multiple) and the point at a given parameter.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 4K Vector equations of lines and the scalar product (7.6, 7.7) | VL1, VL2, VL3 |
