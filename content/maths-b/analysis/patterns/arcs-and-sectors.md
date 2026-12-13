# Pattern catalogue: Arcs and sectors (4MB1, spec 7D)

Written 2026-12-09 from the Pearson papers, mark schemes and examiner reports in `sources/maths-b/`. Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Arcs and sectors appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| 2024-11 | 2 | 4 | 7 | AS1, AS3 (concentric sectors: arc lengths, area between them) |
| 2025-05 | 1R | 16 | 4 | AS2 (radius from an arc length, then the area) |
| 2025-05 | 2 | 4 | 6 | AS1, AS3 (a sector joined to a triangle) |
| 2025-11 | 2 | 4 | 9 | AS2 (sector with radius r; perimeters equal to another shape) |
| 2026-05 | 1 | 22 | 5 | AS4 (tangent and sector: region inside the triangle, outside the sector) |
| 2026-05 | 1R | 11 | 3 | AS1 (perimeter of a sector) |

Not found: 2024-11 P1, 2025-05 P1, 2025-05 P2R, 2025-11 P1, 2026-05 P2, 2026-05 P2R, 2026-11 P1, 2026-11 P2 (the "bisector" hits are loci questions).

## Patterns

### AS1 · Arc length, sector area and perimeter
- **Setup:** a sector with a radius and an angle.
- **Asked:** arc length, area, perimeter (arc + two radii); exact in π on Paper 1 or to 3 s.f.
- **Marks:** M1 θ/360 × 2πr or θ/360 × πr², A1; M1 adding two radii.
- **Answer type:** exact (kπ, a + bπ) or number (sf 3).
- **Common mistakes:** the perimeter without the radii; the diameter in 2πr; θ/180.

### AS2 · Working backwards
- **Setup:** the area or arc length is given with the angle, or the radius.
- **Asked:** the radius or the angle, then another measure.
- **Marks:** M1 forming the equation, M1 rearranging, A1; B1 ft.
- **Answer type:** equation working box; number.

### AS3 · Segments and compound regions (Paper 2)
- **Setup:** a chord cuts off a segment; sectors combined with triangles.
- **Asked:** segment area (sector − ½r² sin θ), its perimeter (arc + chord).
- **Marks:** M1 sector, M1 triangle, A1.
- **Common mistakes:** using the sector as the segment; the chord equal to the radius.

### AS4 · Tangent and sector
- **Setup:** a tangent at a point on the circle meets a radius extended.
- **Asked:** the region inside the triangle and outside the sector.
- **Marks:** M1 the right angle (tangent ⊥ radius) and a side by trigonometry, M1 the angle at the centre, M1 sector, A1.

## What this means for the build
- Sectors drawn with `renderFigure` with the arc as short segments; `showPointNames` now takes a list so the arc's helper points are not named.
- Typical marks: 3–5 on Paper 1; 4–9 on Paper 2.

## Spec coverage

| Spec | Patterns |
|---|---|
| 7D | AS1–AS4 |
