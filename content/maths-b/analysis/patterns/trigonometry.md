# Pattern catalogue: Trigonometry and angles of elevation (4MB1, spec 9A, 9C)

Written 2026-12-13 from the Pearson papers, mark schemes and examiner reports in `sources/maths-b/`. Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students. Calculators are allowed on both papers.

## Where Trigonometry appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| 2024-11 | 1 | 13 | 3 | TG2 (angle of elevation from a raised point over level ground) |
| 2025-05 | 2 | 9 | 9 | TG1 inside a 3D problem (angle to 3 s.f.) |
| 2025-05 | 2R | 9 | 8 | TG1 inside a composite solid |
| 2026-05 | 1 | 25 | 6 | TG2 with bearings (a mast and an angle of elevation) |
| 2026-11 | 1 | 27 | 5 | TG1 (an angle in a prism, 1 d.p.) |
| 2026-11 | 2 | 6 | 7 | TG1 (an angle to 1 d.p.) |

Right-angled trigonometry is also used inside many sine/cosine-rule, bearings and solid questions; those are in their own catalogues.

## Patterns

### TG1 · Right-angled triangles
- **Setup:** a right-angled triangle (or one inside an isosceles triangle, a ladder against a wall).
- **Asked:** a side to 3 s.f.; an angle to 1 d.p. or 3 s.f.
- **Marks:** M1 the correct ratio with values, A1.
- **Answer type:** number (sf 3 or dp 1).
- **Common mistakes:** the wrong ratio; the angle at the wrong vertex; the calculator in radians.

### TG2 · Angles of elevation and depression
- **Setup:** an observer above the ground; a tower and a point on the ground; a raised point looking up.
- **Asked:** a height or distance.
- **Marks:** M1 the trig step, M1 adding the observer's height, A1.
- **Common mistakes:** forgetting the observer's height; putting the angle of depression at the wrong end (it equals the angle of elevation from below, alternate angles).

### TG3 · Two angles from two points
- **Setup:** two points in line with a tower or cliff, with an angle at each.
- **Asked:** the height, or the distance between the points.
- **Marks:** M1 each distance or expression, M1 combining, A1.

### TG4 · Angles up to 180°
- **Setup:** sin x = k with 0° < x < 180° (spec 9A).
- **Asked:** both values.
- **Marks:** B1 each (x and 180° − x).
- **Answer type:** set of numbers (1 d.p.).

## What this means for the build
- Diagrams with `renderFigure`; a dashed horizontal for angles of depression.
- Typical marks: 3–6 on Paper 1; 4–7 on Paper 2.

## Spec coverage

| Spec | Patterns |
|---|---|
| 9A | TG1, TG4 |
| 9C | TG2, TG3 |
