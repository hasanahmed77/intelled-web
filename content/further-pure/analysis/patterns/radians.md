# Pattern catalogue: Radians, arcs and sectors (4PM1, spec 10A)

Written 2026-12-13 from the Pearson papers, mark schemes and examiner reports in `sources/further-pure/` (Nov 2023 – Nov 2026). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Radians appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Nov 2023 | P2 | Q9 | 13 | RD3 (composite logo: perimeter in a form, area to 3 sf) |
| May 2024 | P1R | Q4 | 7 | RD2 (an inequality on a sector) |
| May 2024 | P2 | Q3 | 6 | RD3 (inscribed circle: exact θ, then r from an area) |
| Nov 2024 | P2 | Q1 | 5 | RD1 (exact θ) |
| May 2025 | P1 | Q3 | 6 | RD3 (two overlapping circles: θ from a perimeter, area of R) |
| May 2025 | P2R | Q3 | 6 | RD1, RD3 (segment area) |
| Nov 2025 | P2 | Q1 | 3 | RD1 (area from a perimeter) |
| May 2026 | P1 | Q3 | 6 | RD3 (segment) |
| May 2026 | P1R | Q1 | 3 | RD1 (perimeter from an area) |
| Nov 2026 | P1 | Q2 | 4 | RD3 (segment) |

Not found: Nov 2023 P1, May 2024 P1/P2R, Nov 2024 P1, May 2025 P1R/P2, Nov 2025 P1, May 2026 P2/P2R. **A short opener (3–6 marks) most sittings.**

## Patterns

### RD1 · Arc length and sector area
- **Setup:** a sector with two of r, θ (radians), arc length, area, perimeter given.
- **Asked:** the missing one (area, perimeter, θ exact or 3 sf).
- **Marks:** M1 s = rθ or A = ½r²θ, M1 the second relation, A1.
- **Answer type:** `number` (sf), `exact` (θ as a fraction or with π).
- **Common mistakes:** perimeter missing the two radii; degrees formulae.
- **Difficulty:**
  - Easy: one formula
  - Medium: perimeter to θ to area
  - Hard: θ from a perimeter with an unknown r (quadratic)

### RD2 · An inequality or condition on a sector
- **Setup:** a sector with area and perimeter conditions in r and θ.
- **Asked:** the range of r (or θ).
- **Marks:** M1 each condition, M1 combine, A1.
- **Answer type:** `inequality`.
- **Common mistakes:** dividing by an expression that can be negative.
- **Difficulty:** Easy one condition, Medium two, Hard quadratic.

### RD3 · Segments and composite regions
- **Setup:** a segment (sector minus triangle), overlapping circles, an inscribed circle, a logo from arcs and semicircles.
- **Asked:** exact θ from a geometric fact; area or perimeter of the region (3 sf or exact in a form).
- **Marks:** M1 sector, M1 triangle ½r² sin θ, M1 combine, A1.
- **Answer type:** `number` (sf), `exact`, or `number` boxes for constants in a given form.
- **Common mistakes:** calculator in degree mode for sin θ; adding instead of subtracting the triangle.
- **Difficulty:**
  - Easy: one segment
  - Medium: overlapping circles (two segments)
  - Hard: perimeter in a given form with sin terms; inscribed circle

## What this means for the build

1. **Markable now:** `number`, `exact`, `inequality`.
2. Needed: **C-5** arcs, sectors and a shaded region in `renderFigure` (it draws full circles only).
3. **Typical marks:** 3–13.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 10A Radian measure, arc length and sector area | RD1, RD2, RD3 |
