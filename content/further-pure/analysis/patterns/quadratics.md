# Pattern catalogue: Quadratics and the discriminant (4PM1, spec 2A–2B)

Written 2026-12-13 from the Pearson papers, mark schemes and examiner reports in `sources/further-pure/` (Nov 2023 – Nov 2026). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Quadratics and the discriminant appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Nov 2023 | P1 | Q2 | 7 | QD1, QD2, QD3 (h(x) in x³) |
| Nov 2023 | P2 | Q1 | 5 | QD4 (real unequal roots, exact k) |
| May 2024 | P1 | Q2 | 5 | QD1, QD3 (maximum of 1/f(x)) |
| May 2024 | P2 | Q1 (b) | 4 | QD5 (a cubic meets the axis once: quadratic factor has no real roots) |
| May 2024 | P2R | Q1 | 4 | QD4 (equal roots, two values of k) |
| Nov 2024 | P1 | Q10 (a)(b) | 5 | QD1, QD2 (A − B(x + C)², maximum) |
| Nov 2025 | P1 | Q2 | 5 | QD1, QD2 |
| May 2026 | P1 | Q1 | 4 | QD1, QD2 (line of symmetry) |
| May 2026 | P2R | Q5 (a)(b) | 5 | QD1, QD2 (then a volume, calculus catalogue) |
| Nov 2026 | P1 | Q8 (a)(b) | 4 | QD1, QD2 (tangent at the minimum) |

Not found: May 2024 P1R, Nov 2024 P2, May 2025 (all), Nov 2025 P2, May 2026 P1R/P2.

**Most sittings open a paper with completing the square (3–5 marks), often as the start of a longer question** (roots α, β; a volume; a tangent).

## Patterns

### QD1 · Complete the square
- **Setup:** f(x) = ax² + bx + c with a ≠ 1, sometimes negative (6x − x², 3 + 4x − 9x²).
- **Asked:** f(x) in the form p(x + q)² + r or A − B(x + C)², "find p, q and r" (integers or rationals).
- **Marks:** B1 the coefficient outside, M1 the squared bracket, A1 the constant. 3 marks.
- **Answer type:** separate `number` boxes for each constant (fractions accepted), or an `expression` box with `form: "completed-square"` if we want one box. Needed: a completed-square form check if one box is used; the separate boxes need nothing new.
- **Common mistakes:** taking out a only from the x² term; the sign of the bracket; r found as c − q² instead of c − a·q².
- **Difficulty:**
  - Easy: a = 1 or 2, whole-number q
  - Medium: a negative, rational q
  - Hard: the form A − B(x + C)² with fractions

### QD2 · Read off the minimum or maximum (and where it occurs)
- **Setup:** the completed square from QD1.
- **Asked:** the minimum or maximum value and the x at which it occurs; the line of symmetry; the tangent at the turning point (y = r).
- **Marks:** B1 each (ft their completed square).
- **Answer type:** `number` boxes, `equation` for the line of symmetry (x = −q) or tangent (y = r). Follow-through on QD1.
- **Common mistakes:** sign of x (x = q instead of −q); calling a maximum a minimum when a < 0.
- **Difficulty:**
  - Easy: min value and x
  - Medium: max with a < 0, or the line of symmetry
  - Hard: the tangent at the turning point

### QD3 · Hence: a related function
- **Setup:** after QD1, a second function built from f: 1/f(x), or f with x replaced by x³ (h(x) = 2x⁶ + …).
- **Asked:** the max of 1/f(x) and where; the min of h(x) and where.
- **Marks:** B1 B1 (follow through).
- **Answer type:** `number` (exact fractions; a cube root for the x³ version).
- **Common mistakes:** the max of 1/f taken as 1/(max of f) instead of 1/(min of f).
- **Difficulty:**
  - Easy: k·f(x)
  - Medium: 1/f(x)
  - Hard: f(x³) or f(x²) (x is a root)

### QD4 · The discriminant gives conditions on k
- **Setup:** a quadratic with k in two or three coefficients.
- **Asked:** values of k for equal roots, or the set of k for real unequal / no real roots.
- **Marks:** M1 b² − 4ac (= 0, > 0 or < 0) with k, M1 solve the quadratic in k, A1 values, (M1 A1 the region for an inequality).
- **Answer type:** `set` of two numbers (equal roots); `inequality` in k (exact surds possible, see surds S4).
- **Common mistakes:** using b² + 4ac; the wrong region; forgetting k ≠ 0 when k is the x² coefficient.
- **Difficulty:**
  - Easy: k only in c, equal roots
  - Medium: k in b and c, equal roots (two values)
  - Hard: k in a, b and c; an inequality region

### QD5 · Show a curve meets the axis once (cubic with a known factor)
- **Setup:** a cubic with a given linear factor.
- **Asked:** show the curve crosses the x-axis only once.
- **Marks:** M1 divide to get the quadratic factor, A1, M1 its discriminant, A1 negative so no other roots.
- **Answer type:** a "show that" can't be checked as written; we mark the quadratic factor (`expression`) and the discriminant value (`number`).
- **Common mistakes:** dividing wrongly; concluding without the inequality.
- **Difficulty:**
  - Easy: factor (x − a), monic cubic
  - Medium: factor (2x − 1)
  - Hard: the factor found first from a given condition (factor theorem)

## What this means for the build

1. **Markable now** with separate `number` boxes for the completed-square constants (Pearson asks for the constants) and `equation`, `set`, `inequality` for the rest.
2. Needed (optional): an `expression` form check "completed square" if a one-box answer is ever wanted. Not needed for Pearson-style questions.
3. **Typical marks:** 3–7, very often part (a) of a longer question.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 2A Manipulation of quadratic expressions | QD1, QD2, QD3 |
| 2B The roots of a quadratic equation | QD4, QD5 |
