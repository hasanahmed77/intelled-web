# Pattern catalogue: Stationary points (YMA01 P2, spec 2J)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WMA12: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Stationary points appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | P2 | Q9 | 11 | SP3 |
| Oct 2025 | P2 | Q4(c) | 3 | SP2 |
| Oct 2025 | P2 | Q7(a)(b) | 4 | SP1 |
| Jan 2026 | P2 | Q10(a) | 4 | SP1 |
| June 2026 | P2 | Q9 | 11 | SP3 |

## Patterns

### SP1 · Find and classify stationary points
- **Setup:** a curve with powers (including fractional) and maybe a constant k.
- **Asked:** coordinates of stationary points and their nature; k given the x coordinate.
- **Marks:** M1 differentiate, M1 dy/dx = 0, A1 x, A1 y, M1 A1 second derivative test.
- **Answer type:** `tuple` of `exact`; `choice` maximum/minimum.
- **Common mistakes:** forgetting y; sign of the second derivative misread.
- **Difficulty:**
  - Easy: cubic
  - Medium: fractional powers
  - Hard: find k from a given stationary x

### SP2 · Increasing and decreasing functions
- **Setup:** a cubic.
- **Asked:** the range of x where f is decreasing (or show always increasing).
- **Marks:** M1 f′(x) < 0, M1 critical values, A1.
- **Answer type:** `inequality` in x.
- **Common mistakes:** using f(x) < 0.
- **Difficulty:**
  - Easy: factorising f′
  - Medium: fractions
  - Hard: show increasing for all x (completed square)

### SP3 · Optimisation problems
- **Setup:** a container, logo or field with a fixed volume/area; surface area or perimeter as a function of x.
- **Asked:** show the formula, minimum (maximum) value, justify it's a minimum.
- **Marks:** M1 A1 formula (given), M1 differentiate, M1 set to 0, A1 x, A1 value, M1 A1 second derivative.
- **Answer type:** `number` (sf/dp); `choice` for nature.
- **Common mistakes:** differentiating with respect to the wrong variable; not substituting back.
- **Difficulty:**
  - Easy: area of a rectangle with fixed perimeter
  - Medium: box with fixed volume
  - Hard: composite shape with π

## What this means for the build

1. All types exist.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 2J Stationary points, maxima and minima, increasing and decreasing functions (7.1) | SP1, SP2, SP3 |
