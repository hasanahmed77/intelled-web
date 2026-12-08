# Pattern catalogue: Algebraic fractions (4MB1, spec 3F)

Written 2026-12-09 from the Pearson papers, mark schemes and examiner reports in `sources/maths-b/`. Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Algebraic fractions appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Nov 2024 | P1 | Q14 | 3 | AF1 (difference of two fractions with number denominators, linear numerators) |
| May 2025 | P2 | Q11(a) | 3 | AF3 (sum of a fraction with a quadratic denominator and one with a linear denominator; cancels to a simple fraction) |
| Nov 2025 | P1 | Q24 | 5 | AF4 (a fraction divided by a difference of fractions; three quadratics to factorise) |
| May 2026 | P1R | Q19 | 4 | AF3 (sum of two fractions, one with quadratics top and bottom to cancel first) |
| Nov 2026 | P1 | Q17 | 4 | AF4 (a sum of two fractions in a bracket, multiplied by a third fraction) |

Not found: May 2025 P1, P1R, P2R; Nov 2025 P2; May 2026 P1, P2, P2R; Nov 2026 P2. AF2 (simplifying one fraction by factorising) never appears on its own, but every AF3/AF4 question needs it as a step; it is written from the specification for the Easy level.

## Patterns

### AF1 · Add or subtract fractions with number denominators
- **Setup:** two fractions with linear numerators (one sometimes with a bracket in front) and different number denominators.
- **Asked:** write as a single fraction in its simplest form.
- **Marks:** 3. M2 for a fully correct expression over a common denominator (M1 with one sign error), A1 (simplest form; do not isw).
- **Answer type:** `expression` with form `fraction` (one fraction, nothing common to top and bottom); the M2 box is the numerator over the lowest common denominator, any form.
- **Common mistakes** (Nov 2024 report): \(-2 \times -5\) taken as \(-10\) when subtracting; ignoring the denominator; leaving \(\frac{50 - 8x}{28}\) (not simplest, 2 of 3).
- **Difficulty:** Easy: an addition, denominators like 3 and 4. Medium: a subtraction with brackets in front. Hard: denominators with a common factor (6 and 4) so the lowest common denominator isn't their product.

### AF2 · Simplify a fraction by factorising (from the specification)
- **Setup:** a quadratic over a quadratic, or a quadratic over a linear term, that share a bracket.
- **Asked:** simplify fully.
- **Marks:** 3. M1 factorise the top, M1 factorise the bottom, A1.
- **Answer type:** `expression` with form `fraction`; method boxes for each factorisation (`factorised`).
- **Difficulty:** Easy only (the examined patterns all need it as a step).

### AF3 · Add or subtract fractions with algebraic denominators
- **Setup:** two fractions with linear or quadratic denominators; often one fraction cancels first, or the answer cancels at the end.
- **Asked:** write as a single fraction in its simplest form; show clear algebraic working.
- **Marks:** 3–4. B1/M1 factorising a quadratic; M1 a correct common denominator (two fractions or one); (M1 simplifying a fraction first); A1 cao, do not isw.
- **Answer type:** `expression` with form `fraction`; method boxes: the factorised quadratic, the combined numerator over the common denominator.
- **Common mistakes** (May 2025 P2 report): expanding everything first and making algebra errors; stopping at \(\frac{2x + 4}{(x + 4)(x + 2)}\) without cancelling.
- **Difficulty:** Medium: two linear denominators. Hard: one quadratic denominator that factorises, so the common denominator is the quadratic, and the answer cancels.

### AF4 · Combine, then multiply or divide
- **Setup:** a sum or difference of fractions in a bracket, multiplied or divided by another fraction; quadratics to factorise.
- **Asked:** write as a single fraction in its simplest form.
- **Marks:** 4–5. M1 (M2) factorising; M1 combining the bracket; M1 multiplying (or by the reciprocal for division); A1 oe.
- **Answer type:** `expression` with form `fraction`; method boxes: the bracket as one fraction, the factorised quadratic(s).
- **Common mistakes:** dividing before combining the bracket; cancelling terms instead of factors.
- **Difficulty:** Hard only.

## What this means for the build

1. New expression form `fraction`: one fraction, numerator and denominator integer polynomials in one letter with no common number or bracket (added for this topic). Equivalent arrangements of signs are accepted, as Pearson does ("oe").
2. Method marks use boxes for the factorised quadratic and the combined numerator or bracket.
3. Typical marks: 3 on Paper 1 easy/medium, 4–5 for hard; 3 on Paper 2 inside a functions question.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 3F Algebraic fractions (sum, difference, product, quotient; numerical, linear or quadratic denominators) | AF1, AF2, AF3, AF4 |
