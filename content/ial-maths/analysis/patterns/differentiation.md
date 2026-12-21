# Pattern catalogue: Differentiation, tangents and normals (YMA01 P1, spec 1M–1N)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WMA11: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Differentiation appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | P1 | Q2 | 5 | DF1, DF2 |
| May/June 2025 | P1 | Q8(a)(b) | 7 | DF3, DF4 |
| Oct 2025 | P1 | Q1 | 6 | DF1, DF3 |
| Oct 2025 | P1 | Q8(a)(b) | 4 | DF3 |
| Oct 2025 | P1 | Q10 | 10 | DF3, DF2 |
| Jan 2026 | P1 | Q1(a) | 3 | DF1 |
| Jan 2026 | P1 | Q7(c), Q8(a)(b) | 11 | DF3, DF4 |
| June 2026 | P1 | Q8(a) | 6 | DF3 |

The largest P1 topic: 10–20 marks every sitting.

## Patterns

### DF1 · Differentiate a sum of powers
- **Setup:** y with roots, fractions and products to expand first (e.g. (2x + 5)(x − 1)/√x).
- **Asked:** dy/dx in simplest form.
- **Marks:** M1 xⁿ → xⁿ⁻¹, A1 A1 terms, A1 all simplified.
- **Answer type:** `expression` in x, `form: "simplified"`.
- **Common mistakes:** differentiating a quotient term by term without dividing first.
- **Difficulty:**
  - Easy: polynomial with one negative power
  - Medium: fractional powers
  - Hard: a product or quotient to simplify first

### DF2 · A point with a given gradient
- **Setup:** a curve and a gradient value (or a point where the tangent is parallel to a line).
- **Asked:** the x (or a constant k) where the gradient is given.
- **Marks:** M1 differentiate, M1 set equal and solve, A1.
- **Answer type:** `number` / `exact`.
- **Common mistakes:** setting y (not dy/dx) equal to the gradient.
- **Difficulty:**
  - Easy: linear dy/dx
  - Medium: quadratic dy/dx
  - Hard: the gradient is from a normal found earlier

### DF3 · Tangent or normal at a point
- **Setup:** a curve and an x coordinate.
- **Asked:** the equation of the tangent or normal (y = mx + c, or ax + by + c = 0).
- **Marks:** M1 differentiate, M1 substitute x, M1 line with −1/m for the normal, A1.
- **Answer type:** `equation` (`integerCoefficients` if asked).
- **Common mistakes:** using the tangent gradient for the normal; using y = f′(x) value.
- **Difficulty:**
  - Easy: tangent to a polynomial
  - Medium: normal to a curve with fractional powers
  - Hard: the normal meets the curve again (cubic to solve)

### DF4 · Second derivative and constants from a tangent
- **Setup:** f′(x) with an unknown k; the tangent at a point is given.
- **Asked:** k, then f″(x) at a point.
- **Marks:** M1 f′ = gradient, A1 k, M1 differentiate again, A1.
- **Answer type:** `number`.
- **Common mistakes:** differentiating f′ incorrectly for √x terms.
- **Difficulty:**
  - Easy: f″ of a polynomial
  - Medium: k from a tangent gradient
  - Hard: k and c from a tangent line

## What this means for the build

1. All types exist (`expression`, `equation`, `number`).

## Spec coverage

| Spec point | Patterns |
|---|---|
| 1M Differentiation of xⁿ, gradients and second derivatives (4.1, 4.2) | DF1, DF2, DF4 |
| 1N Tangents and normals (4.3) | DF3 |
