# Pattern catalogue: Angles, polygons and symmetry (4MB1, spec 6A–6E)

Written 2026-12-09 from the Pearson papers, mark schemes and examiner reports in `sources/maths-b/`. Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Angles, polygons and symmetry appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| 2024-11 | 1 | 16 | 4 | AP3 (parallel lines with an isosceles triangle, reasons needed) |
| 2025-05 | 1 | 3 | 2 | AP1 (interior angle of a regular polygon) |
| 2025-05 | 2R | 3 | 6 | AP4 (angles inside part of a regular polygon, angle between diagonals) |
| 2025-11 | 1 | 4 | 2 | AP1 (order of rotational symmetry; lines of symmetry of a combined shape) |
| 2026-05 | 1R | 27 | 6 | AP2 (two regular polygons with sides in x; a quadratic) |
| 2026-05 | 2 | 5 | 7 | AP4 (part of a regular polygon; angles, then a length) |
| 2026-11 | 1 | 20 | 5 | AP5 (regular hexagon with an equilateral triangle and a square; then congruence) |

Not found as a main question: 2024-11 P2, 2025-05 P2, 2025-11 P2, 2026-05 P1, 2026-05 P2R, 2026-11 P2. Angle facts appear inside many circle-theorem, trigonometry and vector questions too.

## Patterns

### AP1 · Regular polygon angles and symmetry
- **Setup:** a regular polygon with a given number of sides, or a given interior/exterior angle.
- **Asked:** exterior angle, interior angle, number of sides, sum of interior angles, order of rotational symmetry.
- **Marks:** B1 each, or M1 (360 ÷ n or 180 − interior) A1.
- **Answer type:** number.
- **Common mistakes:** giving the exterior angle for the interior; using (n − 2) × 180 as each angle; dividing 360 by the interior angle.
- **Difficulty:** Easy: angles from n. Medium: n from the interior angle, then the angle sum. Hard: AP2.

### AP2 · Angle sums and algebraic polygons
- **Setup:** an irregular polygon with angles given as numbers or expressions in x; or two regular polygons whose numbers of sides are x and x + d with exterior angles differing by a given amount.
- **Asked:** a missing angle; x and an angle; a quadratic in x and the number of sides.
- **Marks:** M1 angle sum (n − 2) × 180, M1 the equation, A1; for two polygons B1 the expression 360/(x + d), M1 the equation in x, M1 a quadratic, A1.
- **Answer type:** number; expression (360/(x + d)); equation (working box).
- **Common mistakes:** wrong angle sum (n × 180); sign slips clearing fractions; keeping the negative root.
- **Difficulty:** Easy: numbers only. Medium: a pentagon/hexagon in x. Hard: six to eight sides, or the two-polygon quadratic.

### AP3 · Parallel lines and triangles
- **Setup:** a transversal across parallel lines, often with an isosceles triangle or a straight line through a vertex; the diagram is not to scale.
- **Asked:** a marked angle, with reasons.
- **Marks:** M1 per correct step (alternate/corresponding/co-interior, isosceles base angles, exterior angle), A1; a reason mark when asked.
- **Answer type:** number, with working boxes for the intermediate angles.
- **Common mistakes:** co-interior angles treated as equal; wrong reason names ("Z angles"); assuming the diagram is to scale.
- **Difficulty:** Easy: one step. Medium: alternate angle then isosceles triangle. Hard: three steps (alternate, exterior angle of an isosceles triangle, subtraction).

### AP4 · Inside part of a regular polygon
- **Setup:** several consecutive vertices of a regular polygon, with diagonals drawn.
- **Asked:** an interior angle; an angle in the isosceles triangle cut off by a diagonal; the angle between two diagonals from one vertex.
- **Marks:** B1 interior angle; M1 isosceles triangle or the circle through the vertices, A1.
- **Answer type:** number.
- **Common mistakes:** taking the triangle as equilateral; forgetting each side subtends the same angle at another vertex.
- **Difficulty:** Easy: base angle of the cut-off triangle. Medium: the angle between diagonals. Hard: AP5.

### AP5 · Regular polygons with squares and triangles attached
- **Setup:** a square or equilateral triangle drawn on one side of a regular polygon.
- **Asked:** the angle at the shared vertex; an angle in the isosceles triangle joining the new vertex to the polygon.
- **Marks:** M1 interior angle, A1; M1 isosceles (equal sides from the shared vertex), A1.
- **Answer type:** number.
- **Common mistakes:** angles around a point not used; missing that the new triangle is isosceles.

### AP6 · Properties of quadrilaterals (spec 6D, from the specification)
- Rarely its own question; written from the specification. Name a quadrilateral from its properties (text answer); use a property (opposite angles, neighbouring angles, a kite's equal angles) as an equation in x.
- **Answer type:** text; number; equation working box.

## What this means for the build
- Diagrams drawn from coordinates with `renderFigure` (fixed a duplicate `font-size` attribute in angle and side labels; no published template used it).
- Reasons are not marked (free text); the explanation always names them.
- Typical marks: 2–4 on Paper 1, 4–5 on Paper 2.

## Spec coverage

| Spec | Patterns |
|---|---|
| 6A, 6B | AP3, AP4, AP5 |
| 6C | AP1, AP2, AP3 |
| 6D | AP6 |
| 6E | AP1 (rotational symmetry of regular polygons) |
