# Pattern catalogue: Partial fractions (YMA01 P4, spec 4B)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WMA14: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Partial fractions appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | P4 | Q4 | 8 | PF1, PF3 |
| June 2026 | P4 | Q1 | 9 | PF2, PF4 |

Not found as its own question: Oct 2025, Jan 2026 (partial fractions inside differential equations and integration there).

## Patterns

### PF1 · Distinct linear factors
- **Setup:** (ax + b)/((x − p)(x + q)) or three factors
- **Asked:** A/(…) + B/(…) (+ C/(…))
- **Marks:** M1 form, M1 cover-up or equating, A1 A1
- **Answer type:** `number` boxes for A, B, C or `expression`
- **Common mistakes:** wrong substitution value
- **Difficulty:**
  - Easy: two factors
  - Medium: three factors
  - Hard: numerator degree equal (division first)

### PF2 · Repeated linear factor
- **Setup:** …/((x − 1)(2x + 1)²)
- **Asked:** A, B, C
- **Marks:** M1 form with both powers, M1, A1 A1 A1
- **Answer type:** `number` boxes
- **Common mistakes:** missing the squared term
- **Difficulty:**
  - Easy: simple
  - Medium: coefficients
  - Hard: improper fraction

### PF3 · Integrate partial fractions
- **Setup:** the decomposed form
- **Asked:** exact definite integral as ln form
- **Marks:** M1 ln terms, M1 limits, A1 a + b ln c
- **Answer type:** `exact`
- **Common mistakes:** ½ ln for 1/(2x + 1) forgotten
- **Difficulty:**
  - Easy: two ln terms
  - Medium: with a 1/(x − a)² term
  - Hard: simplify to ln(a/b)

### PF4 · Binomial expansion via partial fractions
- **Setup:** the decomposed form
- **Asked:** first terms and validity
- **Marks:** M1 each expansion, A1, B1 validity
- **Answer type:** `expression`, `inequality`
- **Common mistakes:** validity taken from one factor
- **Difficulty:**
  - Easy: two expansions
  - Medium: with (1 + 2x)⁻²
  - Hard: combined validity

## What this means for the build

1. All types exist.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 4B Partial fractions and integrating them (2.1, 6.3) | PF1, PF2, PF3, PF4 |
