# Pattern catalogue: Sine and cosine rules, problems in 2D and 3D (4PM1, spec 10C–10D)

Written 2026-12-13 from the Pearson papers, mark schemes and examiner reports in `sources/further-pure/` (Nov 2023 – Nov 2026). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Triangles and 3D appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Nov 2023 | P1 | Q6 | 11 | TD3 (square pyramid: height, angles between planes), volume |
| Nov 2023 | P2 | Q2 | 6 | TD1, TD2 (area) |
| May 2024 | P1 | Q1 | 5 | TD2 (area from three sides) |
| May 2024 | P1R | Q3 | 7 | TD1, TD2 |
| May 2024 | P2 | Q8 | 11 | TD3 (prism) |
| May 2024 | P2 | Q9 | 9 | TD3 (prism angles) |
| May 2024 | P2R | Q10 | 11 | TD3 (pyramid) |
| Nov 2024 | P1 | Q3 | 6 | TD1 (ambiguous case) |
| Nov 2024 | P1 | Q4 | 7 | TD3 (prism angle) |
| May 2025 | P1 | Q8 | 13 | TD3 (pyramid with a given face angle) |
| May 2025 | P1R | Q4 | 7 | TD1 (ambiguous: two angles, shortest side) |
| May 2025 | P2 | Q5 | 8 | TD1 (cosine rule as a quadratic, surd answer), TD2 (difference of two areas) |
| May 2025 | P2R | Q6 | 6 | TD3 (rectangular-based pyramid) |
| Nov 2025 | P1 | Q3 | 6 | TD1 (cosine rule as a quadratic in x) |
| Nov 2025 | P2 | Q11 | 11 | TD3 (square pyramid, slant edges given) |
| May 2026 | P1 | Q8 | 10 | TD3 (pyramid with all edges equal) |
| May 2026 | P1R | Q6 | 13 | TD3 (regular tetrahedron) |
| Nov 2026 | P1 | Q9 | 9 | TD3 (triangular pyramid) |

Not found: Nov 2024 P2, May 2026 P2/P2R. **Every sitting has a 3D question (6–13 marks); most have a sine/cosine rule question too.**

## Patterns

### TD1 · Sine and cosine rules (including the ambiguous case)
- **Setup:** a triangle with two sides and an angle, or three sides.
- **Asked:** a side or angle (1 dp / 3 sf); both possible angles (ambiguous case); the cosine rule written as a quadratic in x and solved (exact surd).
- **Marks:** M1 the rule, A1; ambiguous M1 180° − angle, A1.
- **Answer type:** `number` (dp/sf), `set` of two angles, `exact` (surd form) or `number` boxes for constants.
- **Common mistakes:** missing the obtuse solution; cosine rule sign slip.
- **Difficulty:**
  - Easy: one rule, one step
  - Medium: two steps or the ambiguous case
  - Hard: cosine rule as a quadratic with a surd answer

### TD2 · Area of a triangle
- **Setup:** two sides and the included angle, or three sides.
- **Asked:** the area (or the difference of two possible areas, exact form).
- **Marks:** M1 ½ab sin C (after finding an angle), A1.
- **Answer type:** `number`, `exact`.
- **Common mistakes:** using a non-included angle.
- **Difficulty:** Easy included angle given, Medium find the angle first, Hard ambiguous (two areas).

### TD3 · Lengths and angles in 3D solids
- **Setup:** a right pyramid (square, rectangular or triangular base), a prism, a tetrahedron, with some lengths or angles.
- **Asked:** a height (show = exact), the angle between a line and a plane, between two planes, between faces; a volume.
- **Marks:** M1 the right triangle (identify the angle), M1 lengths by Pythagoras, M1 trig, A1 (1 dp).
- **Answer type:** `number` (1 dp angles, 3 sf lengths), `exact` for show-that lengths.
- **Common mistakes:** the wrong angle (edge instead of the perpendicular from the midpoint); using a slant edge as the height.
- **Difficulty:**
  - Easy: line and base in a cuboid or square pyramid
  - Medium: angle between a face and the base
  - Hard: angle between two faces, or a tetrahedron

## What this means for the build

1. **Markable now:** `number`, `exact`, `set`.
2. Needed: **3D figures** (pyramids, prisms, tetrahedra, cones, cylinders) as labelled outline drawings. Needed: **C-5**: `renderFigure` is 2D only; a projection helper (3D points to figure points, hidden edges dashed) covers pyramids and prisms, and ellipses cover cones and cylinders.
3. **Typical marks:** 15–20 per sitting.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 10C Problems in two and three dimensions | TD3 |
| 10D The sine and cosine rules | TD1, TD2 |
