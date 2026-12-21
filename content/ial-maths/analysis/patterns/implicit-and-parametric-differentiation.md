# Pattern catalogue: Implicit and parametric differentiation (YMA01 P4, spec 4E)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WMA14: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Implicit and parametric differentiation appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | P4 | Q1 | 7 | IP1 |
| May/June 2025 | P4 | Q5(a) | 5 | IP2 |
| Oct 2025 | P4 | Q4 | 7 | IP1 |
| Oct 2025 | P4 | Q9(a) | 4 | IP2 |
| Jan 2026 | P4 | Q5(b)(c) | 5 | IP2 |
| Jan 2026 | P4 | Q7 | 7 | IP1 |
| June 2026 | P4 | Q3(a) | 5 | IP2 |
| June 2026 | P4 | Q6 | 8 | IP1, IP3 |

Not found: none.

## Patterns

### IP1 · Implicit differentiation and tangents
- **Setup:** a curve like x² + 3xy − y² = k
- **Asked:** dy/dx, the tangent/normal at a point, constants from a gradient
- **Marks:** M1 product rule term, M1 chain rule on y, A1, M1 line, A1
- **Answer type:** `expression` in x and y; `equation`
- **Common mistakes:** d(xy)/dx = y
- **Difficulty:**
  - Easy: no product term
  - Medium: product term
  - Hard: with eʸ or trig

### IP2 · Parametric differentiation
- **Setup:** x = f(t), y = g(t)
- **Asked:** dy/dx in t, tangent/normal at a point, point with a gradient
- **Marks:** M1 dy/dt ÷ dx/dt, A1, M1 line, A1
- **Answer type:** `expression` in t; `equation`; `exact`
- **Common mistakes:** dividing the wrong way
- **Difficulty:**
  - Easy: polynomial
  - Medium: trig
  - Hard: exponential with exact coordinates

### IP3 · Stationary points and vertical tangents of an implicit curve
- **Setup:** an implicit curve
- **Asked:** the maximum x, points where dy/dx = 0
- **Marks:** M1 numerator = 0 (or denominator), M1 substitute back, A1
- **Answer type:** `tuple`, `number`
- **Common mistakes:** setting dy/dx denominator to 0 for horizontal
- **Difficulty:**
  - Easy: dy/dx = 0
  - Medium: vertical tangents
  - Hard: with a constant to find

## What this means for the build

1. All types exist (`expression` with two variables).

## Spec coverage

| Spec point | Patterns |
|---|---|
| 4E Implicit and parametric differentiation (5.1) | IP1, IP2, IP3 |
