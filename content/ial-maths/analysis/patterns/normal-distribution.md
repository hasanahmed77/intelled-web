# Pattern catalogue: The Normal distribution (YMA01 S1, spec 5M)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WST01: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where The Normal distribution appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | S1 | Q6 | 12 | ND1, ND2, ND3 |
| Oct 2025 | S1 | Q7 | 10 | ND1, ND3 |
| Jan 2026 | S1 | Q7 | 10 | ND1, ND2, ND3 |

Not found: June 2026.

## Patterns

### ND1 · Probabilities by standardisation
- **Setup:** X ~ N(μ, σ²)
- **Asked:** P(X > a), P(a < X < b), a conditional probability
- **Marks:** M1 standardise, A1 z, A1 probability
- **Answer type:** `number` with a range (table vs calculator values, awrt)
- **Common mistakes:** σ² used as σ; P(Z > z) = Φ(z)
- **Difficulty:**
  - Easy: one tail
  - Medium: between two values
  - Hard: conditional or with a binomial count of a sample

### ND2 · Inverse: a value from a probability
- **Setup:** a probability
- **Asked:** the value k (or a percentile)
- **Marks:** M1 z from tables, M1 equation, A1
- **Answer type:** `number`
- **Common mistakes:** sign of z for lower tails
- **Difficulty:**
  - Easy: upper tail
  - Medium: lower tail
  - Hard: P(X > k) = P(Y < 2k)

### ND3 · Unknown mean or standard deviation
- **Setup:** two probabilities, or one with μ known
- **Asked:** μ and/or σ
- **Marks:** M1 z values, M1 equations, M1 solve, A1 A1
- **Answer type:** `number` boxes
- **Common mistakes:** z sign errors
- **Difficulty:**
  - Easy: σ with μ known
  - Medium: μ with σ known
  - Hard: both (simultaneous)

## What this means for the build

1. All types exist (`number` with `range` accuracy for table vs calculator answers).

## Spec coverage

| Spec point | Patterns |
|---|---|
| 5M The Normal distribution (6.1) | ND1, ND2, ND3 |
