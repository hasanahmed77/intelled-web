# Pattern catalogue: Indices and surds (YMA01 P1, spec 1A–1B)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WMA11: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Indices and surds appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | P1 | Q1 | 5 | IS1 |
| May/June 2025 | P1 | Q9(b) | 3 of 6 | IS3 |
| May/June 2025 | P1 | Q10(a) | 3 | IS4 |
| Oct 2025 | P1 | Q4 | 7 | IS2, IS4 |
| Jan 2026 | P1 | Q2(b) | 2 of 4 | IS3 |
| June 2026 | P1 | Q4 | 10 | IS4 |
| June 2026 | P1 | Q7(b) | 2 of 5 | IS3 |

Surds also appear as the required form of answers in straight lines (exact distances), simultaneous equations (p + q√3) and radians (r and θ as a + b√c). Every sitting has indices or surds somewhere, usually early.

## Patterns

### IS1 · Write expressions in the form kxⁿ
- **Setup:** two expressions in x given with roots and fractions (e.g. p = a fourth root of x over a number, q = a constant over a power of x).
- **Asked:** p, (pq)⁻¹, pq², a quotient, each as kxⁿ with k and n simplified.
- **Marks:** B1 for a one-step form; M1 A1 for each combined form (M1 one correct index law applied to a correct power or coefficient).
- **Answer type:** `expression` with `variables: ["x"]` and `form: "simplified"`; separate boxes for k and n are avoided (the form is the answer).
- **Common mistakes:** (pq)⁻¹ taken as −pq; the coefficient left inside the root (∜(16x) → 16x^{1/4}).
- **Difficulty:**
  - Easy: one product or quotient, integer coefficients
  - Medium: a negative power of a product, fractional indices
  - Hard: a root of a fraction raised to a power, coefficient a fraction

### IS2 · Solve an exponential equation with the laws of indices
- **Setup:** an equation such as 2^{3p} = 4^{p+1} or 8^x × 2^{x} = 1/16, all bases powers of one prime.
- **Asked:** solve, without logarithms.
- **Marks:** M1 writing every term as a power of the same base, M1 equating indices, A1 cao.
- **Answer type:** `exact` (a fraction allowed, `decimalOk`).
- **Common mistakes:** adding instead of multiplying indices for (aᵐ)ⁿ; 1/16 taken as 2⁴.
- **Difficulty:**
  - Easy: two terms, bases 2 and 4
  - Medium: a product on one side, bases 2, 4, 8
  - Hard: a fraction or root on one side (√2, 1/32)

### IS3 · Rationalise or simplify a surd answer
- **Setup:** a number like 12/(√3 − 1) or (5 + √2)/(3 − √2), or a surd value reached at the end of another question.
- **Asked:** write in the form a + b√c with integers.
- **Marks:** M1 multiplying top and bottom by the conjugate, A1 correct form (cso).
- **Answer type:** `exact` with `form: "a+b√c"` (and `rationalised`, `simplestSurd`).
- **Common mistakes:** multiplying only the denominator; sign errors expanding (√3 − 1)(√3 + 1).
- **Difficulty:**
  - Easy: k/√n or k/(√n − 1)
  - Medium: (a + √b)/(c − √b)
  - Hard: the surd is the x coordinate where two graphs meet (x√2 − x = 12 → x = 12/(√2 − 1))

### IS4 · Equations in disguise: quadratics in x^k or √x
- **Setup:** an equation such as a x⁶ + b x³ + c = 0 or x − 5√x + 4 = 0, or f(x) = 0 with fractional powers.
- **Asked:** find all real (or exact) solutions, with all working shown.
- **Marks:** M1 forming a quadratic in u = x^k, A1 its roots, M1 undoing the substitution, A1 all solutions (cso; rejecting invalid ones such as √x = −2).
- **Answer type:** `set` of `exact` items.
- **Common mistakes:** keeping √x = negative root; stopping at the values of u.
- **Difficulty:**
  - Easy: quadratic in √x with integer roots
  - Medium: quadratic in x³ or x^{2/3}
  - Hard: the equation must first be rearranged (multiply by √x) and one root rejected

## What this means for the build

1. All answer types exist: `expression`, `exact`, `set`.
2. Typical marks: 5–10 per paper, P1 only.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 1A Laws of indices for rational exponents (1.1) | IS1, IS2, IS4 |
| 1B Surds and rationalising denominators (1.2) | IS3 |
