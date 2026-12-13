# Pattern catalogue: Roots of quadratic equations (α and β) (4PM1, spec 2C)

Written 2026-12-13 from the Pearson papers, mark schemes and examiner reports in `sources/further-pure/` (Nov 2023 – Nov 2026). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Roots of quadratic equations (α and β) appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Nov 2023 | P2 | Q10 | 10 | RQ3 (find αβ from given α + β and α³ + β³), RQ2 |
| May 2024 | P1R | Q10 | 12 | RQ3 (find k from α² + β²), RQ2 (roots α + β and α − β) |
| May 2024 | P2 | Q2 | 8 | RQ1, RQ2 (roots α/β², β/α²-type) |
| Nov 2024 | P1 | Q10 (c)–(e) | 13 | RQ2, RQ4 (identity for (x + y)³, then a second quadratic) |
| May 2025 | P1 | Q5 | 8 | RQ4 (identity), RQ2 |
| Nov 2025 | P1 | Q7 | 10 | RQ4, RQ3 (k from α³ + β³), RQ1 (α − β, exact) |
| May 2026 | P1 | Q11 | 13 | RQ4 ((α + β)³ and the fifth-power expansion), RQ1, RQ2 |
| May 2026 | P1R | Q3 | 11 | RQ1 (α² + β², α − β), RQ2 (answer with surds: prime coefficients) |
| Nov 2026 | P1 | Q8 (c)–(f) | 13 | RQ4, RQ1, RQ2 (g(x) with roots from f's) |

Not found: Nov 2023 P1, May 2024 P1/P2R, Nov 2024 P2, May 2025 P1R/P2/P2R, Nov 2025 P2, May 2026 P2/P2R.

**One long question (8–13 marks) in most sittings, nearly always on Paper 1, often the last or second-last question.** The structure is fixed: identities, symmetric functions, then "form a quadratic equation with integer coefficients".

## Patterns

### RQ1 · Evaluate a symmetric function of the roots
- **Setup:** ax² + bx + c = 0 with roots α, β (numbers given), "without solving the equation".
- **Asked:** α² + β², α³ + β³, 1/α + 1/β, α/β + β/α, α − β (exact, with α > β), α⁵ + β⁵ from a given expansion.
- **Marks:** B1 α + β = −b/a, B1 αβ = c/a, M1 the right identity, A1 the value.
- **Answer type:** `number` / `exact` (fractions and surds for α − β).
- **Common mistakes:** sign of α + β; α² + β² = (α + β)² + 2αβ; solving the equation with the formula (gets no credit when "without solving").
- **Difficulty:**
  - Easy: α² + β² or 1/α + 1/β
  - Medium: α³ + β³, α − β (surd)
  - Hard: fifth powers via a given expansion, or α²/β + β²/α

### RQ2 · Form a quadratic with new roots
- **Setup:** the same α, β; new roots such as 2α + 1 and 2β + 1, α/β² and β/α², α + 1/β².
- **Asked:** a quadratic equation with integer coefficients (sometimes "in the form ax² + bx + c = 0 where a, b, c are primes").
- **Marks:** M1 A1 the sum of the new roots, M1 A1 the product, M1 x² − (sum)x + product = 0, A1 integer coefficients. 6–8 marks.
- **Answer type:** `equation` in x with **integer coefficients required**; working boxes for the new sum and product.
- **Common mistakes:** sign of the sum term; leaving fractions in the final equation; forgetting "= 0".
- **Difficulty:**
  - Easy: roots 2α and 2β (or α + 1, β + 1)
  - Medium: 1/α and 1/β, or α² and β²
  - Hard: α/β² and β/α², or roots that need RQ1's cube or fifth-power results

### RQ3 · Find an unknown coefficient from a root condition
- **Setup:** a quadratic with k (2x² − 8x + k = 0), and a value of α³ + β³ or α² + β² given.
- **Asked:** show k = value (or find k).
- **Marks:** M1 identity in terms of α + β and αβ, M1 substitute with k, A1 solve.
- **Answer type:** `number`.
- **Common mistakes:** using the wrong identity for α³ + β³.
- **Difficulty:**
  - Easy: from α² + β²
  - Medium: from α³ + β³
  - Hard: two unknowns (α + β and αβ both unknown) from two conditions

### RQ4 · Prove an identity used later
- **Setup:** (x + y)³ = x³ + y³ + 3xy(x + y), α² + β² = (α + β)² − 2αβ, (α − β)² = (α + β)² − 4αβ.
- **Asked:** show that (1 mark), then use it.
- **Marks:** B1 (a correct expansion).
- **Answer type:** a "show that" can't be marked as text; we fold it into RQ1 (the identity is the method box).
- **Common mistakes:** none worth a box.
- **Difficulty:** n/a (part of RQ1)

## What this means for the build

1. Needed: **M-11**, an integer-coefficients check on `equation` answers. Today `equation` accepts any non-zero multiple, so x² − (19/6)x + 1/4 = 0 would pass where Pearson asks for integer coefficients (12x² − 38x + 3 = 0, any integer multiple). Add `integerCoefficients: true` (all coefficients integers after moving everything to one side; any integer multiple accepted).
2. Pearson sometimes wants prime or specific-form coefficients; separate `number` boxes for a, b, c cover that.
3. **Typical marks:** 8–13, mostly Paper 1.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 2C Functions of the roots of a quadratic equation | RQ1, RQ2, RQ3, RQ4 |
