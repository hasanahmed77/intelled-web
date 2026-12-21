# Pattern catalogue: Definite integration and areas (YMA01 P2, spec 2K)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WMA12: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Definite integration appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | P2 | Q3 | 5 | DI3 |
| Oct 2025 | P2 | Q7(c) | 6 | DI2 |
| Jan 2026 | P2 | Q4 | 5 | DI1 |
| Jan 2026 | P2 | Q10(b) | 4 | DI2 |
| June 2026 | P2 | Q8(c) | 7 | DI3 |

## Patterns

### DI1 · Evaluate a definite integral (or find a limit)
- **Setup:** ∫ from 1 to k of a sum of powers = a value.
- **Asked:** the value, or the possible values of k.
- **Marks:** M1 integrate, M1 limits, A1.
- **Answer type:** `number` / `exact` / `set`.
- **Common mistakes:** subtracting the wrong way.
- **Difficulty:**
  - Easy: numeric limits
  - Medium: fractional powers
  - Hard: unknown limit (quadratic in k or √k)

### DI2 · Area between a curve and the x-axis
- **Setup:** a curve crossing the x-axis, region above or below.
- **Asked:** the area (taking care of negative parts), or k so that two areas are equal.
- **Marks:** M1 integrate, M1 limits, A1.
- **Answer type:** `number` / `exact`.
- **Common mistakes:** adding signed areas.
- **Difficulty:**
  - Easy: one region above the axis
  - Medium: region bounded by a horizontal line too
  - Hard: equal areas give k

### DI3 · Area between a curve and a line (or two curves)
- **Setup:** a curve and a line (chord PQ) or a circle and parabola.
- **Asked:** the exact area of the region.
- **Marks:** M1 intersections, M1 integrate the difference (or curve minus trapezium), A1.
- **Answer type:** `exact` / `number`.
- **Common mistakes:** wrong order of subtraction; trapezium area wrong.
- **Difficulty:**
  - Easy: line y = k
  - Medium: a sloping line
  - Hard: two curves

## What this means for the build

1. All types exist.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 2K Definite integrals and areas between curves and lines (8.1, 8.2) | DI1, DI2, DI3 |
