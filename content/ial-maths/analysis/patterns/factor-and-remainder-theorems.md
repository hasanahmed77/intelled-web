# Pattern catalogue: Factor and remainder theorems (YMA01 P2, spec 2B)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WMA12: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Factor and remainder theorems appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | P2 | Q4 | 9 | FR2, FR3 |
| Oct 2025 | P2 | Q4(a)(b) | 9 | FR3, FR1, FR4 |
| Jan 2026 | P2 | Q3 | 7 | FR1, FR3 |
| June 2026 | P2 | Q1 | 4 | FR1, FR3 |

Every sitting: one question, 4–9 marks, usually early.

## Patterns

### FR1 · Remainder by the remainder theorem
- **Setup:** a cubic f(x) and a divisor (x − a) or (2x + 3).
- **Asked:** the remainder.
- **Marks:** M1 f(a) or f(−b/a), A1.
- **Answer type:** `number` (or `exact` fraction).
- **Common mistakes:** f(−3/2) taken as f(3/2); f(3) for (2x + 3).
- **Difficulty:**
  - Easy: (x − a)
  - Medium: (x + a)
  - Hard: (ax + b), fractional value

### FR2 · Unknown coefficients from factor and remainder facts
- **Setup:** f(x) = ax³ + bx² + … with two conditions (a factor, a remainder).
- **Asked:** show a relation, then find a and b.
- **Marks:** M1 f(−3) = 0, A1 relation, M1 second equation, M1 solve, A1 both.
- **Answer type:** two `number` boxes.
- **Common mistakes:** f(3) for (x + 3); arithmetic with fractional powers of ½.
- **Difficulty:**
  - Easy: one unknown
  - Medium: two unknowns, two factors
  - Hard: a factor and a remainder for (2x − 1)

### FR3 · Quotient by algebraic division
- **Setup:** a cubic and a linear divisor.
- **Asked:** the quotient (and remainder).
- **Marks:** M1 division to a quadratic, A1 quotient, A1 remainder.
- **Answer type:** `expression` for Q(x), `number` for R.
- **Common mistakes:** missing a zero x² term; wrong sign of the remainder.
- **Difficulty:**
  - Easy: exact factor (x − a)
  - Medium: non-zero remainder
  - Hard: (2x + 3) divisor

### FR4 · Fully factorise and solve f(x) = 0 / count real roots
- **Setup:** a cubic with one known factor.
- **Asked:** factorise fully, solve, or prove f(x) = 0 has exactly one real root (discriminant of the quadratic factor).
- **Marks:** M1 quotient, M1 factorise, A1; or M1 b² − 4ac < 0 for the quadratic, A1 conclusion.
- **Answer type:** `expression` (`form: "factorised"`), `set` of roots, `number` for the number of real roots.
- **Common mistakes:** stopping at the quadratic factor.
- **Difficulty:**
  - Easy: three integer roots
  - Medium: a fractional root
  - Hard: one real root (quadratic factor with negative discriminant)

## What this means for the build

1. All types exist.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 2B Algebraic division, the factor and remainder theorems (2.1) | FR1, FR2, FR3, FR4 |
