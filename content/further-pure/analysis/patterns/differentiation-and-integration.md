# Pattern catalogue: Differentiation and integration (4PM1, spec 9A–9B)

Written 2026-12-13 from the Pearson papers, mark schemes and examiner reports in `sources/further-pure/` (Nov 2023 – Nov 2026). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Differentiation and integration appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Nov 2023 | P1 | Q8 (a) | 5 | DI2 (quotient with e^(3x+1), answer in a given form) |
| May 2024 | P1R | Q6 | 10 | DI1 (velocity with e and sin; see kinematics) |
| May 2024 | P2 | Q5 | 7 | DI2 (product), DI3 (second derivative identity) |
| Nov 2024 | P2 | Q3 | 5 | DI2 (product with e^(3x) and a root, exact gradient) |
| May 2025 | P1R | Q9 (a) | 2 | DI2 (chain rule on a power) |
| May 2025 | P2 | Q9 | 8 | DI2 (e^(4t) cos 2t), DI3 (find M and N) |
| May 2025 | P2R | Q8 | 5 | DI2 (e^(3x) over a root, gradient to 3 sf) |
| Nov 2025 | P1 | Q6 | 8 | DI2 (e^(4x) cos 3x), DI3 |
| May 2026 | P1R | Q4 (a)(b) | 6 | DI2 (product with a root; dy/dx in a given form) |
| May 2026 | P2 | Q4 (a) | 3 | DI2 |
| May 2026 | P2R | Q2 (a) | 3 | DI4 (f from f′ and a point) |
| Nov 2026 | P1 | Q3 | 5 | DI2 (quotient with e^(3x), A and B to find) |

Calculus runs through almost every long question (areas, tangents, stationary points, rates, kinematics); this topic holds the pure differentiate/integrate skills. Not found as a stand-alone question: Nov 2023 P2, May 2024 P1/P2R, Nov 2024 P1, May 2025 P1, Nov 2025 P2, May 2026 P1.

## Patterns

### DI1 · Differentiate or integrate sums of xⁿ, sin ax, cos ax, e^(ax)
- **Setup:** a function with several such terms (fractional and negative powers included).
- **Asked:** dy/dx; ∫ f(x) dx; a definite integral (exact).
- **Marks:** M1 one term right, A1 all; integration +c (B1) for indefinite.
- **Answer type:** `expression` in x; `expression` with no variables for an exact definite value (e, π, ln). Both need M-10.
- **Common mistakes:** d/dx cos ax = a sin ax (sign); ∫ e^(ax) = a e^(ax); √x as x^(1/2) slip.
- **Difficulty:**
  - Easy: powers of x
  - Medium: sin ax, cos ax, e^(ax) mixed with powers
  - Hard: definite integral with exact e and π terms

### DI2 · Product, quotient and chain rules
- **Setup:** y = e^(ax)·cos bx, x·√(3x − 4), e^(3x+1)/(5x²), (1 + x²)^(−4).
- **Asked:** dy/dx, often in a given form (Ae^(…)(Bx − A)/(Cx³), (Mx + N)/(2√(3x − 4))) with constants to find; the gradient at a point (exact or 3 sf).
- **Marks:** M1 the rule's structure, A1 each part, M1 simplify to the form, A1 constants.
- **Answer type:** `number` boxes for the constants of the form; `expression` for dy/dx; `exact` / `number` (sf) for a gradient value.
- **Common mistakes:** quotient rule numerator order; chain-rule factor missed; e^(3x) differentiated as e^(3x).
- **Difficulty:**
  - Easy: chain rule on (ax + b)ⁿ or e^(ax+b)
  - Medium: product or quotient, a gradient at a point
  - Hard: product of e and trig, then a given form with constants

### DI3 · A second-derivative relation
- **Setup:** y = e^(ax) cos bx (or e^(2x)(x² + 5x)).
- **Asked:** show dy/dx = … (in terms of y), then find M, N so that y″ + My′ + Ny = 0.
- **Marks:** M1 A1 y′, M1 A1 y″, M1 substitute and compare, A1 A1.
- **Answer type:** `number` boxes for M and N, with working boxes for y′ and y″ (`expression` in t or x).
- **Common mistakes:** sign errors in the second product rule; not replacing e·cos by y.
- **Difficulty:**
  - Easy: y = e^(ax) (one constant)
  - Medium: polynomial times e^(ax)
  - Hard: e^(ax) times sin/cos

### DI4 · Find f from f′ and a point
- **Setup:** f′(x) a polynomial; the curve passes through a given point.
- **Asked:** f(x).
- **Marks:** M1 integrate, A1, M1 use the point for c, A1.
- **Answer type:** `expression` in x (c found).
- **Common mistakes:** forgetting c; substituting into f′.
- **Difficulty:**
  - Easy: quadratic f′
  - Medium: negative powers
  - Hard: trig or exponential terms

## What this means for the build

1. Needed: **M-10 calculus notation.** Checked 2026-12-13: plain `sin(3x)` works, but LaTeX `\\sin x`, `\\cos^2 x`, `\\ln x` are unreadable (in the expected value too) and `e` is an unknown variable, so e^{2x} and (e⁶ − 1)/3 can't be marked. MathLive sends LaTeX, so every answer here needs M-10.
2. Needed (M-10): indefinite integrals with "+ c": accept any constant (`plusConstant: true`). Today x³ + 2x + c fails as an unknown variable.
3. **Typical marks:** 3–8 stand-alone; calculus is in most long questions.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 9A Differentiating and integrating sums of powers of x, sin ax, cos ax and eᵃˣ | DI1, DI4 |
| 9B Differentiating a product, a quotient and a function of a function | DI2, DI3 |
