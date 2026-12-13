# Pattern catalogue: Loci and constructions (4MB1, spec 6M, 6N)

Written 2026-12-09 from the Pearson papers, mark schemes and examiner reports in `sources/maths-b/`. Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Loci and constructions appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| 2024-11 | 1 | 3 | 2 | LC2 (construct a perpendicular bisector) |
| 2025-05 | 2 | 2 | 5 | LC1, LC3 (loci inside a trapezium: from a point, from a side, equidistant from two sides) |
| 2025-05 | 2R | 2 | 4 | LC1, LC2 (a circle locus; a perpendicular bisector) |
| 2025-11 | 1 | 5 | 2 | LC2 (construct a perpendicular bisector) |
| 2026-05 | 1 | 19 | 5 | LC1, LC3 (loci inside a triangle: from a vertex, from a side, an angle bisector) |
| 2026-11 | 1 | 19 | 5 | LC1, LC3 (loci inside a triangle, then an angle bisector) |

Not found: 2024-11 P2, 2025-05 P1, 2025-05 P1R, 2025-11 P2, 2026-05 P1R, 2026-05 P2, 2026-05 P2R, 2026-11 P2.

## Patterns

### LC1 · Distance from a point or a line
- **Setup:** a shape drawn accurately (cm or a scale); a fixed point or side.
- **Asked:** construct the locus of points a given distance from it (an arc, or a parallel line); shade a region.
- **Marks:** B1 per locus drawn within tolerance (±2 mm).
- **Answer type:** a drawing. Not markable yet (backlog M-9). Our templates test the same idea with labelled grid points: which points are on / inside the locus.
- **Common mistakes:** a full circle where only points inside the shape are asked; measuring from the wrong point; wrong radius.

### LC2 · Equidistant from two points (perpendicular bisector)
- **Setup:** two points or a segment.
- **Asked:** construct the perpendicular bisector with compass arcs.
- **Marks:** M1 two pairs of intersecting arcs, A1 the line.
- **Answer type:** a drawing (M-9). Templates: grid points the same distance from A and B; nearer to A than B; with coordinates, the midpoint, gradient and equation of the bisector, and the point on an axis equidistant from A and B.
- **Common mistakes:** arcs too small to cross; joining the arc crossings to the midpoint by eye.

### LC3 · Equidistant from two lines (angle bisector)
- **Setup:** an angle of a triangle or two sides of a shape.
- **Asked:** construct the angle bisector; combine with LC1 for a region.
- **Marks:** M1 arcs, A1 the bisector; B1 for the region.
- **Answer type:** a drawing (M-9). Templates: nearer to the x-axis than to the y-axis (the bisector y = x) as one condition of a region.

### LC4 · Locus as an equation (from the specification)
- Not in the papers as a drawing task; the coordinate form of LC1 and LC2: a circle (x − a)² + (y − b)² = r² and where it meets an axis.
- **Answer type:** equation; set of numbers (3 s.f.).

## What this means for the build
- **Gap: drawing answers.** Pearson's loci and constructions questions are drawn with ruler and compasses on the paper's diagram. The app can't take or mark a drawing. Story M-9 in `docs/backlog.md`. Until then the topic is practised with region decisions (sets of labelled points) and coordinate loci.
- Typical marks: 2–5 on Paper 1; 4–5 on Paper 2.

## Spec coverage

| Spec | Patterns |
|---|---|
| 6M | LC1, LC2, LC3, LC4 |
| 6N | LC2, LC3 (constructions: tested through their loci until M-9) |
