# Pattern catalogue: Pythagoras' theorem (4MB1, spec 6F)

Written 2026-12-09 from the Pearson papers, mark schemes and examiner reports in `sources/maths-b/`. Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Pythagoras' theorem appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| 2025-05 | 1 | 5 | 2 | PY1 (a shorter side of a right-angled triangle) |
| 2026-05 | 2R | 3 | 5 | PY3 (a cuboid edge from the surface area, then a diagonal) |
| 2026-11 | 1 | 11 | 3 | PY4 (a kite's diagonals inside a circle; the radius) |

Not found as a main question: 2024-11 P1, 2024-11 P2, 2025-05 P1R, 2025-05 P2, 2025-05 P2R, 2025-11 P1, 2025-11 P2, 2026-05 P1, 2026-05 P1R, 2026-05 P2, 2026-11 P2. Pythagoras is used as a step in many trigonometry, circle, area, vector and coordinate questions.

## Patterns

### PY1 · A side of a right-angled triangle
- **Setup:** a right-angled triangle with two sides given (the hypotenuse may be one of them).
- **Asked:** the third side, exact or to 3 s.f.
- **Marks:** M1 for the sum (or difference) of squares, A1 (awrt 3 s.f.).
- **Answer type:** number (exact, or sf 3).
- **Common mistakes:** adding squares when the hypotenuse is given; forgetting the square root; premature rounding.
- **Difficulty:** Easy: the hypotenuse. Medium: a shorter side, half-centimetre values.

### PY2 · Pythagoras inside other shapes
- **Setup:** an isosceles triangle (height from the midpoint of the base), a rhombus or kite (diagonals cross at right angles), the distance between two coordinate points.
- **Asked:** a height, area, side or perimeter; a distance.
- **Marks:** M1 the right triangle's squares (with the halved length), M1 follow-on (area, 4 × side), A1.
- **Answer type:** number, with a working box for the intermediate length.
- **Common mistakes:** not halving the base or the diagonal; sign errors with negative coordinates.

### PY3 · Pythagoras in 3D
- **Setup:** a cuboid ABCDEFGH or a square-based pyramid with its vertex above the centre.
- **Asked:** a face diagonal; the space diagonal; the vertical height; a missing edge from the surface area first.
- **Marks:** M1 the base diagonal, M1 the 3D step, A1 (1 d.p.); M1 A1 for the edge from the area.
- **Answer type:** number (dp 1), working boxes for the base diagonal or half-diagonal.
- **Common mistakes:** using the edge instead of the half-diagonal in a pyramid; adding the three edges; rounding AC early.
- **Difficulty:** Easy: face diagonals. Medium: space diagonal or pyramid height. Hard: edge from the surface area, then the space diagonal.

### PY4 · Two triangles or a circle
- **Setup:** a triangle split by an altitude (spec: "any acute-angled triangle where an altitude is given"); a chord at right angles to a diameter.
- **Asked:** a far side through the shared altitude; the radius of the circle.
- **Marks:** M1 the shared side squared, M1 the second triangle (or r² = (r − d)² + h²), A1.
- **Answer type:** number; equation working box for the radius.
- **Common mistakes:** treating the two triangles as one; OE taken as d instead of r − d.

## What this means for the build
- Diagrams from `renderFigure`; cuboids and pyramids drawn in oblique projection with hidden edges dashed.
- Answers to 3 s.f. or 1 d.p. as Pearson asks; working boxes take any value that rounds correctly.
- Typical marks: 2–3 on Paper 1; 3–6 on Paper 2.

## Spec coverage

| Spec | Patterns |
|---|---|
| 6F (2D) | PY1, PY2, PY4 |
| 6F (3D) | PY3 |
| 6F (altitude in an acute triangle) | PY4 |
