# Pattern catalogue: Stationary points, maxima and minima (4PM1, spec 9D–9E)

Written 2026-12-13 from the Pearson papers, mark schemes and examiner reports in `sources/further-pure/` (Nov 2023 – Nov 2026). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Stationary points, maxima and minima appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Nov 2023 | P2 | Q7 | 9 | SP2 (S from a constraint), SP1 justify |
| May 2024 | P2 | Q8 | 11 | SP3 (prism, minimise surface area) |
| May 2024 | P2R | Q11 (c) | 4 | SP1 (trig curve) |
| Nov 2024 | P1 | Q7 | 9 | SP3 (shape area) |
| May 2025 | P1 | Q9 (a) | 5 | SP4 (cubic coefficients from its turning points) |
| May 2025 | P2 | Q6 | 10 | SP3 (cylinder with fixed surface area, max volume) |
| May 2025 | P2R | Q7 | 11 | SP3 (cuboid with fixed volume, min surface area) |
| Nov 2025 | P2 | Q5 | 10 | SP3 (cylinder) |
| May 2026 | P1 | Q5 (b) | 3 | SP1 (exact x of max and min of a cubic) |
| May 2026 | P2 | Q4 (b) | 2 | SP1 (no stationary points) |
| May 2026 | P2 | Q7 | 12 | SP3 (rectangle and semicircles, max area) |
| May 2026 | P2R | Q6 | 9 | SP3 (cylinder) |

Not found: Nov 2023 P1, May 2024 P1/P1R, Nov 2024 P2, May 2025 P1R, Nov 2025 P1, May 2026 P1R, Nov 2026 P1. **A "show that A = …, then maximise" question almost every sitting (9–12 marks).**

## Patterns

### SP1 · Find and classify stationary points
- **Setup:** a curve (polynomial, or with e or trig).
- **Asked:** the coordinates of the stationary points (exact); max or min with a reason; show there are none.
- **Marks:** M1 differentiate, M1 set = 0 and solve, A1 x, A1 y; M1 second derivative (or sign), A1 nature.
- **Answer type:** `set` of `tuple` points; `text` choice (max/min) per point; for "none": the discriminant `number`.
- **Common mistakes:** solving f(x) = 0 instead of f′(x) = 0; nature not justified.
- **Difficulty:**
  - Easy: quadratic or simple cubic
  - Medium: cubic with surd x values
  - Hard: e or trig functions

### SP2 · Optimise an expression from a constraint
- **Setup:** two numbers with a linear relation; S in both.
- **Asked:** show S in one variable; the x giving min S with justification; the min value.
- **Marks:** M1 substitute, A1 (show); M1 differentiate, M1 = 0, A1 x; M1 A1 justify; A1 value.
- **Answer type:** `expression` (S in x) as a working box, `number` for x and the value.
- **Common mistakes:** choosing the wrong root; no justification.
- **Difficulty:**
  - Easy: quadratic S
  - Medium: cubic S, one root rejected
  - Hard: fractional powers

### SP3 · A shape with a fixed measure: maximise or minimise
- **Setup:** a cylinder, cuboid, prism or composite shape with a fixed surface area, volume or perimeter.
- **Asked:** show the variable quantity as a function of one variable; its max or min (exact); the dimension giving it; justify.
- **Marks:** M1 A1 the constraint, M1 A1 substitute (show), M1 differentiate, M1 = 0, A1, M1 A1 nature and value.
- **Answer type:** `expression` for the show-that (working), `number` / `exact` (with π) for the value and dimension.
- **Common mistakes:** the total surface area of a cylinder missing the ends; algebra slips in substituting.
- **Difficulty:**
  - Easy: rectangle with fixed perimeter
  - Medium: cylinder or cuboid
  - Hard: composite (semicircles) shape, exact π answer

### SP4 · Unknown coefficients from turning points
- **Setup:** a cubic with unknown a, b, c and given turning-point coordinates.
- **Asked:** a, b, c.
- **Marks:** M1 f′ = 0 at both points, M1 f through a point, M1 solve, A1.
- **Answer type:** `number` boxes.
- **Common mistakes:** using f instead of f′ for the turning conditions.
- **Difficulty:**
  - Easy: one unknown
  - Medium: two
  - Hard: three

## What this means for the build

1. **Markable now:** `number`, `exact`, `set` of `tuple`, `text` for max/min.
2. **Typical marks:** 9–12.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 9D Stationary points and turning points | SP1, SP4 |
| 9E Maxima and minima | SP1, SP2, SP3 |
