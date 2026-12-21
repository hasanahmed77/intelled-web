# Pattern catalogue: Trigonometric graphs (YMA01 P1, spec 1L)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WMA11: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Trigonometric graphs appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | P1 | Q4 | 6 | TR1, TR3 |
| Oct 2025 | P1 | Q9(a) | 2 | TR2 |
| Jan 2026 | P1 | Q9 | 7 | TR2, TR3 |
| June 2026 | P1 | Q9 | 5 | TR1, TR3 |

## Patterns

### TR1 · Key points of a transformed sine or cosine curve
- **Setup:** y = a sin x, y = cos(x + k) or y = sin(x − π/8) + c, in degrees or radians.
- **Asked:** coordinates of a maximum, minimum or axis crossing shown on the sketch.
- **Marks:** B1 each coordinate.
- **Answer type:** `tuple` (items `exact` with π).
- **Common mistakes:** a phase shift the wrong way.
- **Difficulty:**
  - Easy: y = a cos x
  - Medium: horizontal shift
  - Hard: shift and vertical translation

### TR2 · Equation of a trig graph from its sketch
- **Setup:** a described curve: amplitude, period, a known point.
- **Asked:** f(x).
- **Marks:** B1 amplitude/shape, B1 period/shift.
- **Answer type:** `expression` in x (equivalent forms accepted; sampling handles sin/cos).
- **Common mistakes:** stretch factor inverted (sin 2x vs sin ½x).
- **Difficulty:**
  - Easy: a sin x
  - Medium: sin bx
  - Hard: negative cos with a vertical shift

### TR3 · Number of solutions in an interval
- **Setup:** an equation like 4 cos x = 3 or f(x) = g(x) over a wide interval.
- **Asked:** the number of solutions (with a reason).
- **Marks:** B1 per count.
- **Answer type:** `number`.
- **Common mistakes:** counting per period but missing the endpoints; values outside the range (5 + 4 cos x = 1 has solutions only at minima).
- **Difficulty:**
  - Easy: one period
  - Medium: many periods
  - Hard: touching points (one per period) and endpoints

## What this means for the build

1. All types exist. Sketching needs M-9; key points and counts are asked instead.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 1L Graphs of sine, cosine and tangent (3.3) | TR1, TR2, TR3 |
