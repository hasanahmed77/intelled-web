# Pattern catalogue: Sine rule, cosine rule and 3D problems (4MB1, spec 9B)

Written 2026-12-13 from the Pearson papers, mark schemes and examiner reports in `sources/maths-b/`. Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Sine and cosine rules appear

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| 2025-05 | 1 | 24 | 6 | SR1, SR2 (points in a horizontal plane) |
| 2025-05 | 2 | 9 | 9 | SR4 (a right pyramid on a regular hexagon: lengths and an angle between lines) |
| 2025-05 | 2R | 10 | 7 | SR1, SR2 (formulas quoted) |
| 2025-11 | 2 | 10 | 7 | SR2, SR3 |
| 2026-05 | 1R | 26 | 6 | SR4 (a right pyramid on a rectangle) |
| 2026-05 | 2 | 5 | 7 | SR1, SR3 |
| 2026-05 | 2R | 3, 6 | 5, 7 | SR4 (cuboid), SR1 |
| 2026-11 | 2 | 12 | 13 | SR3 inside a vectors question |

Also used inside bearings and solids questions. Spec notes: the angle between two planes, or between a line and a plane, is not set; 3D questions use angles between two lines.

## Patterns

### SR1 · Sine rule
- **Asked:** a side from two angles and a side; an angle from two sides and a non-included angle.
- **Marks:** M1 the rule with values, A1.
- **Common mistakes:** pairing a side with the wrong angle; the obtuse case (we keep the given angle opposite the longer side, so the answer is unique).

### SR2 · Cosine rule
- **Asked:** a side from two sides and the included angle; an angle from three sides.
- **Marks:** M1, A1.
- **Common mistakes:** adding 2bc cos A; evaluating (b² + c² − 2bc) cos A.

### SR3 · Area ½ab sin C
- **Asked:** the area; a side from the area; the area of a quadrilateral split by a diagonal.
- **Marks:** M1 A1; M1 M1 A1 for two triangles.

### SR4 · Problems in three dimensions
- **Setup:** a cuboid or right pyramid.
- **Asked:** lengths by Pythagoras in 3D, then an angle between two lines by the cosine rule or right-angled trigonometry.
- **Marks:** M1 each length, M1 the angle method, A1.

## What this means for the build
- Paper 2 stems quote the rules in square brackets as the paper does.
- Cuboids drawn with `renderFigure` (hidden edges dashed).
- Typical marks: 3–6 on Paper 1; 5–9 on Paper 2.

## Spec coverage

| Spec | Patterns |
|---|---|
| 9B | SR1–SR4 |
