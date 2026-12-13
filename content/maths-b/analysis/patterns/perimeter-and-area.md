# Pattern catalogue: Perimeter and area (4MB1, spec 7A, 7B)

Written 2026-12-09 from the Pearson papers, mark schemes and examiner reports in `sources/maths-b/`. Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Perimeter and area appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| 2025-05 | 1R | 20 | 5 | PA3 (rectangle with sides in x: perimeter, then a quadratic inequality for the area) |
| 2025-11 | 1 | 18 | 4 | PA2 (compound shape with sides in x and a given area) |
| 2026-05 | 1R | 6 | 3 | PA2 (trapezium with an unknown parallel side from its area) |
| 2026-05 | 2R | 5 | 6 | PA2, PA3 (two shapes with equal areas; x to 3 s.f.) |
| 2026-11 | 1 | 25 | 6 | PA2, PA3 (pentagon and trapezium of equal area) |
| 2026-11 | 2 | 9 | 12 | PA4 (rectangle with a semicircle; area in terms of x; then calculus) |

Not found as a main question: 2024-11 P1, 2024-11 P2, 2025-05 P1, 2025-05 P2, 2025-05 P2R, 2025-11 P2, 2026-05 P1, 2026-05 P2. Areas of triangles (½ab sin C) are in the trigonometry catalogues; sectors in arcs-and-sectors.

## Patterns

### PA1 · Areas of standard shapes
- **Setup:** a triangle, parallelogram or trapezium with a base and perpendicular height.
- **Asked:** the area.
- **Marks:** M1 the formula with values, A1.
- **Answer type:** number.
- **Common mistakes:** using a slant side as the height; forgetting the half (triangle, trapezium); adding a half for a parallelogram.

### PA2 · Unknown lengths and compound shapes
- **Setup:** a trapezium or rectilinear shape with one length unknown and the area given; a shape split into rectangles.
- **Asked:** x; the area and perimeter of a compound shape.
- **Marks:** M1 the area expression = value, M1 rearranging, A1; or M1 splitting, A1, B1 perimeter.
- **Answer type:** number; equation working box.
- **Common mistakes:** missing sides in the perimeter; double-counting an overlap.

### PA3 · Areas leading to quadratics
- **Setup:** a rectangle with sides x and x + d; two shapes with equal areas in x.
- **Asked:** x (the positive root); the perimeter; a range of x for an area inequality.
- **Marks:** M1 forming the quadratic, M1 solving, A1 rejecting the negative root.
- **Answer type:** equation working box; number.
- **Common mistakes:** keeping the negative root; expanding errors.

### PA4 · Circles and semicircles (Paper 2)
- **Setup:** a circle from its diameter; a rectangle with a semicircle on one side; a running track.
- **Asked:** circumference, area, perimeter, a diameter from a perimeter; 3 s.f.
- **Marks:** M1 A1 each.
- **Answer type:** number (sf 3); equation working box.
- **Common mistakes:** 2πr with the diameter; including the internal side in the perimeter; a whole circle where a semicircle is drawn.

## What this means for the build
- Diagrams with `renderFigure`; curved edges drawn as short segments. Side labels now get extra horizontal room so labels on vertical sides aren't clipped.
- Typical marks: 2–6 on Paper 1; 4–6 on Paper 2.

## Spec coverage

| Spec | Patterns |
|---|---|
| 7A | PA1–PA4 |
| 7B | PA1, PA2, PA3, PA4 |
