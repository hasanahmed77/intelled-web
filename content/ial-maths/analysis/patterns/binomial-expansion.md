# Pattern catalogue: Binomial expansion (YMA01 P2, spec 2G)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WMA12: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Binomial expansion appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | P2 | Q1 | 6 | BE1, BE3 |
| Oct 2025 | P2 | Q2 | 6 | BE2 |
| Jan 2026 | P2 | Q1 | 6 | BE1, BE2 |
| June 2026 | P2 | Q7 | 9 | BE1, BE4 |

Every sitting: question 1 or 2, 6–9 marks.

## Patterns

### BE1 · First terms of (a + bx)ⁿ
- **Setup:** (a + bx)ⁿ with n ≤ 10, possibly with a constant k.
- **Asked:** the first 3 or 4 terms in ascending powers, simplified.
- **Marks:** M1 binomial coefficients with powers, B1 first term, A1 A1 terms.
- **Answer type:** `expression` in x (the truncated expansion; `form: "expanded"`).
- **Common mistakes:** bx not bracketed when raised to a power; aⁿ forgotten.
- **Difficulty:**
  - Easy: (1 + bx)ⁿ
  - Medium: (a + bx)ⁿ
  - Hard: terms in k

### BE2 · Unknowns from coefficients
- **Setup:** the expansion with an unknown p or k and some coefficients given, or a relation between coefficients.
- **Asked:** p, k and remaining coefficients.
- **Marks:** M1 equation, A1 each.
- **Answer type:** `number` / `exact`.
- **Common mistakes:** forgetting p² in the x² coefficient.
- **Difficulty:**
  - Easy: one coefficient gives p
  - Medium: then q and r
  - Hard: ratio of two coefficients

### BE3 · A product with the expansion
- **Setup:** (c + kx)(a + bx)ⁿ.
- **Asked:** the coefficient of x² (or k given it).
- **Marks:** M1 two products contributing, A1.
- **Answer type:** `number`.
- **Common mistakes:** only one contribution.
- **Difficulty:**
  - Easy: coefficient of x
  - Medium: coefficient of x²
  - Hard: find k from it

### BE4 · Approximation with the expansion
- **Setup:** the expansion and a small value of x.
- **Asked:** an estimate of a number (e.g. a power or a root) from the expansion.
- **Marks:** M1 substitute, A1.
- **Answer type:** `number` (dp) or `exact` (a fraction).
- **Common mistakes:** choosing x that makes the expansion invalid.
- **Difficulty:**
  - Easy: 1.01⁸
  - Medium: (2 − x)⁶ at x = 0.05
  - Hard: a root estimated from a fraction

## What this means for the build

1. All types exist.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 2G Binomial expansion of (a + bx)ⁿ for positive integer n (4.5) | BE1, BE2, BE3, BE4 |
