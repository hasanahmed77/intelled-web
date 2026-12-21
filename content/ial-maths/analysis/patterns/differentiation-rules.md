# Pattern catalogue: Differentiation: chain, product and quotient rules (YMA01 P3, spec 3I)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WMA13: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Differentiation: chain, product and quotient rules appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | P3 | Q4(b) | 2 | DR2 |
| Oct 2025 | P3 | Q6 | 7 | DR1, DR2 |
| Oct 2025 | P3 | Q7 | 7 | DR3 |
| Jan 2026 | P3 | Q2 | 6 | DR1, DR2 |
| Jan 2026 | P3 | Q8 | 4 | DR4 |
| June 2026 | P3 | Q3 | 6 | DR2 |
| June 2026 | P3 | Q6 | 6 | DR3 |

Not found: none.

## Patterns

### DR1 · Chain and product rule derivative
- **Setup:** y = ln(2x² + 3), x² ln x, e^{3x} sin x
- **Asked:** dy/dx simplified, or its value at a point
- **Marks:** M1 rule form, A1, A1 simplified
- **Answer type:** `expression` in x
- **Common mistakes:** missing the inner derivative
- **Difficulty:**
  - Easy: chain rule
  - Medium: product rule
  - Hard: product with chain inside

### DR2 · Quotient rule and a stated form
- **Setup:** f(x) = (ax + b)/(cx + d) or e^{2x}/x²
- **Asked:** f′(x) in a given form, turning points
- **Marks:** M1 quotient form, A1, M1 f′ = 0, A1
- **Answer type:** `expression`; `tuple`
- **Common mistakes:** sign in the numerator
- **Difficulty:**
  - Easy: linear over linear
  - Medium: exponential over polynomial
  - Hard: then the turning point

### DR3 · Stationary points with standard functions
- **Setup:** a curve with ln, e or trig
- **Asked:** show the stationary x satisfies an equation, or range of k for two turning points
- **Marks:** M1 derivative, M1 = 0, A1; discriminant M1 A1
- **Answer type:** `inequality`, `exact`
- **Common mistakes:** not considering the domain
- **Difficulty:**
  - Easy: one stationary point
  - Medium: form a quadratic
  - Hard: condition on k

### DR4 · dy/dx = 1/(dx/dy)
- **Setup:** x = sin 3y or x = y e^{2y}
- **Asked:** dy/dx in terms of x or y, the gradient at a point
- **Marks:** M1 dx/dy, M1 reciprocal, A1
- **Answer type:** `expression`, `number`
- **Common mistakes:** not inverting
- **Difficulty:**
  - Easy: x = ln y
  - Medium: x = sin ky
  - Hard: in terms of x via an identity

## What this means for the build

1. All types exist (normalize.ts reads sin, ln, e).

## Spec coverage

| Spec point | Patterns |
|---|---|
| 3I Differentiating eˣ, ln x and trigonometric functions; product, quotient and chain rules; dy/dx = 1/(dx/dy) (4.1–4.3) | DR1, DR2, DR3, DR4 |
