# Pattern catalogue: Kinematics, areas and volumes (4PM1, spec 9C)

Written 2026-12-13 from the Pearson papers, mark schemes and examiner reports in `sources/further-pure/` (Nov 2023 – Nov 2026). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Kinematics, areas and volumes appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Nov 2023 | P1 | Q5 | 8 | CA3 (volume between a curve and a line) |
| Nov 2023 | P2 | Q3 | 8 | CA1 |
| May 2024 | P1 | Q5 | 9 | CA1 |
| May 2024 | P1 | Q7 (c) | 5 | CA2 (area by a normal) |
| May 2024 | P1R | Q6 | 10 | CA1 (velocity with e and sin) |
| May 2024 | P2 | Q6 | 10 | CA2 (between two curves) |
| May 2024 | P2R | Q9 | 10 | CA2 (e^(3x) curve and a line) |
| Nov 2024 | P1 | Q5 | 10 | CA1 (rest times, a > 0, distance with a turn) |
| Nov 2024 | P1 | Q9 | 10 | CA3 (curve and line, two pieces) |
| Nov 2024 | P2 | Q9 (c) | 5 | CA2 (trig area) |
| May 2025 | P1 | Q1 | 7 | CA1 (never at rest) |
| May 2025 | P1 | Q11 | 7 | CA3 (find b from a volume) |
| May 2025 | P1 | Q9 (c) | 4 | CA2 (cubic, regions above and below) |
| May 2025 | P1R | Q3 | 10 | CA1 |
| May 2025 | P1R | Q10 (c) | 6 | CA2 (sin curve and a line) |
| May 2025 | P2R | Q11 | 12 | CA2 (exponential, normal, region) |
| Nov 2025 | P2 | Q4 | 9 | CA1 (minimum speed) |
| Nov 2025 | P2 | Q7 (c) | 4 | CA2 (cubic, exact area) |
| Nov 2025 | P2 | Q10 (b) | 5 | CA3 |
| May 2026 | P1 | Q4 | 11 | CA1 (displacement from a given value, least speed) |
| May 2026 | P1 | Q5 (c) | 5 | CA2 (cubic) |
| May 2026 | P1 | Q10 | 9 | CA2 (curve and a line) |
| May 2026 | P1R | Q5 | 9 | CA1 (v = 2 cos 3t) |
| May 2026 | P2R | Q5 (c) | 6 | CA3 (quadratic and a line) |
| May 2026 | P2R | Q11 (c) | 4 | CA2 (exact integral of sin³ via identity) |
| Nov 2026 | P1 | Q5 | 10 | CA1 (from acceleration) |
| Nov 2026 | P1 | Q11 | 9 | CA2 (exponential and a line) |

Every sitting has a kinematics question (7–11 marks) and at least one area or volume (5–12 marks).

## Patterns

### CA1 · Kinematics with calculus
- **Setup:** v (or a, or s) as a function of t: quadratic, with e or trig on the R papers; an initial condition.
- **Asked:** when at rest; acceleration at a time; range of t with a > 0; displacement at a time; distance travelled over an interval (with a change of direction); minimum speed; show never at rest.
- **Marks:** M1 differentiate or integrate, A1; M1 use the condition, A1; distance: M1 split at rest times, M1 A1 total.
- **Answer type:** `number` (exact or 3 sf), `set` (rest times), `inequality` (range of t).
- **Common mistakes:** distance found as displacement (not splitting at the turn); +c forgotten when integrating from a; least speed vs least velocity.
- **Difficulty:**
  - Easy: a and s from a polynomial v
  - Medium: distance with a change of direction
  - Hard: e or trig in v, or least speed (vertex of v and |v|)

### CA2 · Area between a curve and the x-axis, or a line
- **Setup:** a curve (polynomial, e^(ax), sin, a rational part) with a line or the x-axis; intersections found first.
- **Asked:** the exact area of the region (sometimes regions above and below the axis).
- **Marks:** M1 limits, M1 integrate, A1, M1 subtract (line or triangle), A1 exact.
- **Answer type:** `expression` with no variables for exact values (e, π, ln), or `exact`/`number`.
- **Common mistakes:** adding a negative area; wrong limits; trapezium/triangle part missed.
- **Difficulty:**
  - Easy: polynomial and the x-axis
  - Medium: curve and a line
  - Hard: exponential or trig, regions on both sides

### CA3 · Volume of revolution about the x-axis
- **Setup:** a curve (often y² given, or √ form) and a line; region rotated 360°.
- **Asked:** the exact volume in terms of π; or an unknown limit from a given volume.
- **Marks:** M1 π∫y² dx, M1 integrate, A1, M1 the cone/line part, A1.
- **Answer type:** `exact` in terms of π (or `expression` with no variables); `number` for an unknown limit.
- **Common mistakes:** π∫y dx; squaring a sum term by term; the cone formula with the wrong radius.
- **Difficulty:**
  - Easy: y² given, x-axis region
  - Medium: curve and line, one piece
  - Hard: two pieces, or find a limit

## What this means for the build

1. **Markable now:** `number`, `set`, `inequality`, `exact` (π answers).
2. Needed: **M-10** for exact answers with e and ln (e.g. (e⁶ − 1)/3, 4 ln 2): neither `exact` nor `expression` reads them today.
3. Figures: `renderGraph` already draws sampled curves, lines and a shaded region.
4. **Typical marks:** 15–25 per paper across CA1–CA3.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 9C Kinematics, areas and volumes of revolution | CA1, CA2, CA3 |
