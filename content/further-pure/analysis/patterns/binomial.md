# Pattern catalogue: The binomial series (4PM1, spec 6A)

Written 2026-12-13 from the Pearson papers, mark schemes and examiner reports in `sources/further-pure/` (Nov 2023 – Nov 2026). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where The binomial series appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Nov 2023 | P1 | Q9 | 11 | BN1 ((1 + kx²)^(n) with n a fraction), BN3 (two primes from coefficients), BN5 (integrate the series) |
| May 2024 | P1R | Q2 | 8 | BN2 (A and n from given coefficients) |
| May 2024 | P2 | Q7 | 7 | BN1, BN3 (a linear factor times the series; one coefficient a multiple of another) |
| May 2024 | P2R | Q2 | 5 | BN1 (2/√(1 + 3x)), BN4 (validity) |
| Nov 2024 | P1 | Q6 | 12 | BN1 (take out a factor of 4), BN2, BN5 (approximate a root) |
| May 2025 | P1 | Q6 | 8 | BN1 (rewrite with A, B first), BN5 |
| Nov 2025 | P1 | Q1 | 3 | BN1 |
| May 2026 | P1R | Q7 | 11 | BN1, BN4, BN3 |
| May 2026 | P2 | Q6 | 11 | BN1, BN4, BN3 (product of two expansions) |
| Nov 2026 | P1 | Q10 | 14 | BN2 (n and k from a coefficient relation), BN1, BN4, BN5 |

Not found: Nov 2023 P2, May 2024 P1, Nov 2024 P2, May 2025 P1R/P2/P2R, Nov 2025 P2, May 2026 P1/P2R.

**One question most sittings (5–14 marks), always with n negative or fractional.** The expansion is in ascending powers to x³ (or x⁶ in x²), coefficients as exact fractions in lowest terms.

## Patterns

### BN1 · Expand (a + bx)ⁿ for rational n
- **Setup:** (1 + kx)ⁿ, (1 − kx²)ⁿ, or (a + bx)ⁿ needing a factor aⁿ taken out first; n = −2, −1/2, 1/2, 3/4, −3 etc.
- **Asked:** the first four terms (to x³, or to x⁶ in x²), coefficients as exact fractions.
- **Marks:** M1 correct binomial structure (n(n − 1)/2! etc.), A1 two terms, A1 all four.
- **Answer type:** `expression` (the polynomial, `form: "expanded"`); or one `number` box per coefficient when the template wants partial credit like Pearson's A1/A1.
- **Common mistakes:** (kx)² written kx²; not taking out aⁿ (or taking out a instead of aⁿ); factorial denominators missed.
- **Difficulty:**
  - Easy: (1 + kx)ⁿ with n = −1 or −2
  - Medium: fractional n, (1 − kx²)
  - Hard: (a + bx)ⁿ with a ≠ 1, or a quotient (p + qx)/(1 + kx)ⁿ

### BN2 · Find n and k from coefficients
- **Setup:** "the expansion of (1 + kx)ⁿ begins 1 + Ax + Bx² …" with values or a relation (B = 4C, nk = 1/5).
- **Asked:** n and k (then the next coefficient).
- **Marks:** M1 nk = A, M1 n(n − 1)k²/2 = B, M1 solve, A1 A1.
- **Answer type:** two `number` boxes.
- **Common mistakes:** losing the 2! ; dividing equations the wrong way round.
- **Difficulty:**
  - Easy: k given, find n
  - Medium: both from two coefficients
  - Hard: a relation between later coefficients

### BN3 · Multiply by a polynomial and match coefficients
- **Setup:** (a + bx) × (expansion), or the product of two expansions.
- **Asked:** the expansion of the product to a given power; an unknown from a coefficient condition (a coefficient is a multiple of another, or two given coefficients give primes a, b).
- **Marks:** M1 multiply out the relevant terms, A1; M1 the equation, A1.
- **Answer type:** `expression` (expanded, in terms of k allowed), `number` for the unknowns.
- **Common mistakes:** missing a cross term.
- **Difficulty:**
  - Easy: (1 + x) times an expansion
  - Medium: one unknown from a coefficient condition
  - Hard: two unknowns from two coefficients

### BN4 · Range of validity
- **Setup:** after BN1.
- **Asked:** the values of x for which the expansion is valid.
- **Marks:** B1 |kx| < 1 rearranged (|x| < 1/k, or |x| < √(1/k) in x²).
- **Answer type:** `inequality` (−a < x < a).
- **Common mistakes:** |x| < k instead of 1/k; for (a + bx)ⁿ forgetting to divide by a.
- **Difficulty:**
  - Easy: (1 + kx)
  - Medium: (1 − kx²)
  - Hard: (a + bx)

### BN5 · Use the series: approximate a value or integrate
- **Setup:** after BN1; a value of x inside the range of validity.
- **Asked:** an approximation of a root or a fraction (e.g. √2 to 5 dp, choosing x); an estimate of ∫₀^0.2 of the series.
- **Marks:** M1 choose x correctly (or integrate term by term), M1 substitute, A1 (cao to the stated accuracy).
- **Answer type:** `number` with `dp` or `sf`; a working box for the chosen x.
- **Common mistakes:** picking an x outside the range of validity; not multiplying back the factor aⁿ.
- **Difficulty:**
  - Easy: x given
  - Medium: choose x for a given root
  - Hard: integrate the series between limits

## What this means for the build

1. **Markable now:** `expression` (expanded polynomial in x, coefficients exact; equivalence by sampling works for a polynomial), `number`, `inequality`.
2. Checked 2026-12-13: an extra x⁴ term marks wrong; equal terminating decimals (0.375 for 3/8) are accepted, which matches our "oe" decision for fractions.
3. **Typical marks:** 5–14.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 6A The binomial series (1 + x)ⁿ | BN1, BN2, BN3, BN4, BN5 |
