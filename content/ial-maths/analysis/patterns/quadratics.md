# Pattern catalogue: Quadratics (YMA01 P1, spec 1C)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WMA11: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Quadratics appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | P1 | Q10(b) | 4 | QD3 |
| Oct 2025 | P1 | Q5(a) | 3 | QD1 |
| Oct 2025 | P1 | Q6(b) | 5 | QD3 |
| Jan 2026 | P1 | Q7(a)(b) | 7 | QD1, QD2 |
| June 2026 | P1 | Q5(a)(b) | 5 | QD1, QD2 |
| June 2026 | P1 | Q10(b) | 4 | QD3 |

Not found: none; every sitting has completing the square or the discriminant.

## Patterns

### QD1 · Complete the square
- **Setup:** a quadratic ax² + bx + c with a ≠ 1 (often negative, e.g. −2x² + 12x − 7).
- **Asked:** write in the form a(x + b)² + c (or p − q(x + r)²).
- **Marks:** B1 a, M1 the bracket (x ± b/2a)², A1 c. Each constant can be its own box.
- **Answer type:** three `number` boxes (a, b, c), or `expression` with `variables: ["x"]`.
- **Common mistakes:** taking out a only from the x² term; the sign of c when a < 0.
- **Difficulty:**
  - Easy: a = 1, even b
  - Medium: a = 2 or 3
  - Hard: a negative, fractions in b/2a

### QD2 · Turning point and maximum/minimum value from the completed square
- **Setup:** the completed square form from QD1, or y = that quadratic.
- **Asked:** coordinates of the turning point, the max/min value, the x where it occurs.
- **Marks:** B1 ft each coordinate.
- **Answer type:** `tuple` of `number` (or `exact`).
- **Common mistakes:** x coordinate with the wrong sign (−b instead of b).
- **Difficulty:**
  - Easy: minimum of x² + bx + c
  - Medium: maximum of a negative quadratic
  - Hard: the minimum of a related expression (the gradient function of a cubic)

### QD3 · Discriminant conditions
- **Setup:** a quadratic with an unknown k in its coefficients, or a line meeting a curve (giving such a quadratic).
- **Asked:** the range of k for no real roots / two distinct roots / at least one intersection, or show that k satisfies a given quadratic when the line is a tangent.
- **Marks:** M1 b² − 4ac used with the right inequality, A1 a correct quadratic in k, M1 solving it (critical values), A1 the correct region.
- **Answer type:** `inequality` in k (e.g. "k < 1 or k > 9").
- **Common mistakes** (2020 report): sign errors forming the quadratic; choosing the inside region instead of the outside; the last mark lost for missing brackets.
- **Difficulty:**
  - Easy: x² + kx + 9 = 0 has equal roots → values of k
  - Medium: no real roots, k in two coefficients
  - Hard: a line and curve (reciprocal or quadratic) must first be combined into one quadratic

## What this means for the build

1. All answer types exist: `number`, `tuple`, `inequality`, `expression`.
2. Typical marks: 5–10 per paper.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 1C Quadratic functions, the discriminant, completing the square and solving quadratics (1.3–1.5) | QD1, QD2, QD3 |
