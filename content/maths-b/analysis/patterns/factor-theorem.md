# Pattern catalogue: Factor theorem and cubics (4MB1, spec 3D–3E)

Written 2026-12-09 from the Pearson papers, mark schemes and examiner reports in `sources/maths-b/`. Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Factor theorem and cubics appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Nov 2024 | 1 | 23 | 6 | FT1, FT3 |
| May 2025 | 2 | 10(a)(b) | 5 (of a longer graph question) | FT1, FT3 |
| May 2025 | 2R | 11(a)(b) | 6 (of a longer curve question) | FT1, FT4 |
| Nov 2025 | 1 | 27 | 7 | FT5, FT3, FT6 |
| May 2026 | 1R | 20 | 4 | FT1, FT2 |
| May 2026 | 2 | 11(e) | 6 (of a functions question) | FT1, FT4 |
| Nov 2026 | 1 | 23 | 4 | FT5, FT4 (no mark scheme yet) |

Not found: Nov 2024 P2, May 2025 P1 and P1R, Nov 2025 P2, May 2026 P1 and P2R, Nov 2026 P2.

Every sitting with a factor-theorem question opens with "use the factor theorem to show …", then uses the factor. On Paper 2 the cubic is often the start of a longer question (a curve to plot, a function); only the algebra parts belong to this topic.

## Patterns

### FT1 · Show that a linear expression is a factor
- **Setup:** a cubic f(x) with integer coefficients and a linear expression, (x ± k) or (ax ± b).
- **Asked:** use the factor theorem to show it is a factor.
- **Marks:** M1 substituting the right value (x = k for (x − k), x = b/a for (ax − b)) consistently into every term; A1 the value worked out "= 0" with no errors. Long division scores nothing here. Substituting −k instead of k earns M1 only (May 2025 P2).
- **Answer type:** a "show that" can't be checked as a single value. We mark it as two boxes: the value of x substituted (number or exact, M1) and the value of f there (number 0, A1).
- **Common mistakes** (examiner reports): long division instead of the factor theorem; substituting −k for (x − k); one arithmetic slip, then forcing "= 0".
- **Difficulty:**
  - Easy: (x ± k), monic cubic, small k.
  - Medium: (x ± k), leading coefficient 2 or 3.
  - Hard: (ax ± b), so the value is a fraction.

### FT2 · Find the quadratic factor (algebraic division)
- **Setup:** a cubic and one of its linear factors (often just shown with FT1).
- **Asked:** write f(x) = (x − k)Q(x) and find the quadratic Q(x).
- **Marks:** M1 any two terms of the quadratic right; A1 the whole quadratic (cao, no isw if they go on to solve).
- **Answer type:** expression (form expanded).
- **Common mistakes:** sign errors in the division, wrong constant term (the quadratics with ±1 constant seen when the cubic's constant was −2).
- **Difficulty:** as FT1.

### FT3 · Factorise the cubic completely
- **Setup:** a cubic with three rational roots and one factor given.
- **Asked:** hence factorise completely, showing clear algebraic working.
- **Marks:** 3–4 marks: M1 a start on the quadratic factor, M1 the full quadratic, M1 factorising it (brackets expand to two of three terms), A1 all three factors. A correct answer with no working scores 0.
- **Answer type:** expression (form factorised). Working box for the quadratic factor (M1 M1).
- **Common mistakes:** writing (x − 2)(x + 3/2) instead of (2x + 3) (fractions inside brackets, A0); going on to solve and giving roots instead of factors.
- **Difficulty:** Easy monic with integer roots; Medium leading coefficient 2 or 3 so one factor is (ax + b); Hard the given factor is (ax + b).

### FT4 · Solve the cubic (or find where the curve crosses the x-axis)
- **Setup:** a cubic with a known linear factor.
- **Asked:** hence solve f(x) = 0, or find the x-coordinates where y = f(x) crosses the x-axis.
- **Marks:** M1 start on the quadratic factor, A1 (or M1) the full quadratic, M1 solving it (factorising or the formula), A1 all three solutions.
- **Answer type:** set of exact numbers; working box for the quadratic factor.
- **Common mistakes:** giving only the two roots of the quadratic and leaving out the root from the linear factor; stopping at the factorised form; solving the cubic on a calculator (no credit when algebra is asked for).
- **Difficulty:** as FT3.

### FT5 · Find an unknown coefficient
- **Setup:** a cubic with one unknown coefficient (or a term like ax and 20a) and a given factor.
- **Asked:** find (or show) the value of the constant, then use the cubic (FT3 / FT4).
- **Marks:** M1 substituting the root and setting the result to 0; A1 the value with working.
- **Answer type:** number.
- **Common mistakes:** substituting −k; dropping the "= 0"; arithmetic slips with fractional roots.
- **Difficulty:** Medium a root that is a whole number; Hard a fractional root, or the constant appearing in two terms.

### FT6 · Solve a cubic in a substituted expression
- **Setup:** the cubic from earlier parts, with x replaced by a linear expression in another letter, e.g. (3y + 1).
- **Asked:** hence solve the new equation.
- **Marks:** M1 recognising the bracket equals each root of f (ft their roots); A1 all three values, no extras.
- **Answer type:** set of exact numbers.
- **Common mistakes:** expanding the whole thing; solving for the bracket and stopping.
- **Difficulty:** Hard only.

## What this means for the build

1. No new answer types: number, exact, expression (expanded, factorised) and set are enough.
2. FT1 "show that" is marked through its working: the value substituted (M1) and f of that value (A1). The common error of substituting the opposite value gets its own feedback.
3. Paper 1 (10 questions per worksheet): shorter FT1 + FT2 / FT3 / FT5 questions of 4–7 marks. Paper 2 (5 per worksheet): curve-crossing and function-style questions (FT1 + FT4, FT5 + FT4).

## Spec coverage

| Spec point | Patterns |
|---|---|
| 3D Factor theorem (cubics, factors (ax ± b)) | FT1, FT3, FT4, FT5, FT6 |
| 3E Dividing a cubic by a linear factor | FT2, FT3, FT4 |
