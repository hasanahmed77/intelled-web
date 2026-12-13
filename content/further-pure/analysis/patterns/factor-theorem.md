# Pattern catalogue: Algebraic division, factor and remainder theorems (4PM1, spec 3A–3B)

Written 2026-12-13 from the Pearson papers, mark schemes and examiner reports in `sources/further-pure/` (Nov 2023 – Nov 2026). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Algebraic division, factor and remainder theorems appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Nov 2023 | P1 | Q3 | 8 | FT3 (g from g′ and a point, then a factor), FT2 |
| May 2024 | P2 | Q1 | 6 | FT1 (find a from a factor), FT4 (quadratic factor has no real roots) |
| May 2024 | P2R | Q4 | 11 | FT3 (remainder of f′ and a factor give p, q), FT2 |
| Nov 2024 | P2 | Q7 (a)(b) | 6 | FT1 (show a factor), FT2 (exact roots, a surd pair) |
| May 2025 | P1 | Q9 (b) | 4 | FT1, FT2 (after finding the cubic from its turning points) |
| May 2025 | P2R | Q5 | 8 | FT3 (one remainder is k times another), FT4 |
| Nov 2025 | P2 | Q7 (a)(b) | 8 | FT3 (factor and remainder of f′), FT2 |
| May 2026 | P1 | Q5 (a) | 7 | FT1, FT2 (coordinates of the three x-intercepts) |
| May 2026 | P2R | Q1 | 4 | FT5 (a quadratic factor of a cubic) |

Not found: Nov 2023 P2, May 2024 P1/P1R, Nov 2024 P1, May 2025 P1R/P2, Nov 2025 P1, May 2026 P1R/P2, Nov 2026 P1.

**Most sittings, on either paper, 4–11 marks; often the opening of a calculus question** (the roots become the limits of an area).

## Patterns

### FT1 · Use the factor theorem
- **Setup:** a cubic with one unknown coefficient, and a linear factor (x − a) or (bx − a).
- **Asked:** show (x − a) is a factor, or find the unknown given that it is.
- **Marks:** M1 substitute the root (f(a/b)), A1 = 0 (or the value of the unknown). Long division gets no credit where the question says "use the factor theorem".
- **Answer type:** `number` (the unknown); a "show that" is marked through the value f(a) = 0 in a box.
- **Common mistakes:** substituting −a for (x − a); for (3x + 2) using x = 2/3 instead of −2/3.
- **Difficulty:**
  - Easy: (x − a), monic cubic
  - Medium: (bx ± a), fractional root
  - Hard: the unknown appears twice (a and 12a)

### FT2 · Factorise fully and solve the cubic
- **Setup:** the cubic with a known factor.
- **Asked:** factorise completely; solve f(x) = 0 (exact roots, surds if the quadratic factor doesn't factorise); the coordinates where the curve crosses the x-axis.
- **Marks:** M1 divide (or compare coefficients) to a quadratic factor, M1 factorise or the formula, A1 complete factorisation; M1 A1 the roots.
- **Answer type:** `expression` with `form: "factorised"` for the factorisation; `set` for the roots (exact surds allowed).
- **Common mistakes:** sign errors in the division; leaving the quadratic unfactorised; giving decimals when exact roots are asked.
- **Difficulty:**
  - Easy: monic cubic, integer roots
  - Medium: leading coefficient 2 or 3, a fractional root
  - Hard: the quadratic factor gives surd roots

### FT3 · Two conditions give two unknowns
- **Setup:** f(x) = px³ + qx² + … with two unknowns; one condition from a factor, one from a remainder (of f or of f′), or "the remainder on dividing by (x − 2) is 4 times the remainder on dividing by (x + 1)".
- **Asked:** show p = …, find q.
- **Marks:** M1 each condition as an equation (M1 differentiate first when f′ is used), dM1 solve the simultaneous equations, A1 A1.
- **Answer type:** two `number` boxes; working boxes for the two equations.
- **Common mistakes:** using f instead of f′; remainder theorem sign (dividing by (x + 2) means f(−2)).
- **Difficulty:**
  - Easy: one unknown, one remainder
  - Medium: two unknowns, a factor and a remainder
  - Hard: a remainder of f′, or one remainder a multiple of another

### FT4 · Show the cubic has only one real root
- **Setup:** a cubic with a known factor whose quadratic factor has a negative discriminant.
- **Asked:** show f(x) = 0 has only one real root (or the curve meets the x-axis once).
- **Marks:** M1 the quadratic factor, A1, M1 its discriminant, A1 b² − 4ac < 0 so one root.
- **Answer type:** `expression` (the quadratic factor) and `number` (the discriminant).
- **Common mistakes:** finding the discriminant of the cubic's coefficients.
- **Difficulty:**
  - Easy: factor given
  - Medium: factor found from FT1 first
  - Hard: unknown found from FT3 first

### FT5 · A quadratic factor of a cubic
- **Setup:** a quadratic and a cubic; "show that the quadratic is a factor".
- **Asked:** factorise the quadratic, then show it divides the cubic (both its linear factors are factors).
- **Marks:** B1 the factorisation, M1 f(root) = 0 for each linear factor (or division), A1.
- **Answer type:** `expression` (factorised quadratic), `expression` (the other factor of the cubic).
- **Common mistakes:** checking only one of the linear factors.
- **Difficulty:**
  - Easy: monic quadratic
  - Medium: non-monic quadratic
  - Hard: then solve the cubic

## What this means for the build

1. **Markable now:** `number`, `set` (exact roots), `expression` with `form: "factorised"`.
2. "Use the factor theorem" can't be enforced on our side; the working box asks for f(a), which is what the method mark rewards.
3. **Typical marks:** 4–11, often the start of a calculus question.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 3A Simple algebraic division | FT2, FT4, FT5 |
| 3B The factor and remainder theorems | FT1, FT3 |
