# Pattern catalogue: Exponentials and logarithms (YMA01 P2, spec 2H)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WMA12: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Exponentials and logarithms appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | P2 | Q6 | 10 | EL2, EL3 |
| Oct 2025 | P2 | Q3(a) | 2 | EL1 |
| Oct 2025 | P2 | Q9 | 10 | EL2, EL4 |
| Jan 2026 | P2 | Q7 | 9 | EL1, EL2 |
| June 2026 | P2 | Q6 | 8+ | EL1, EL4, EL5 |

## Patterns

### EL1 · Solve aˣ = b with logarithms
- **Setup:** 3 × 2⁻ˣ = 300 000, 8^{2x − 5} = 20.
- **Asked:** x to a given accuracy, or exactly as a + b log₂ 5.
- **Marks:** M1 take logs, M1 rearrange, A1.
- **Answer type:** `number` (dp/sf); `exact` for the log form.
- **Common mistakes:** log(3 × 2ˣ) = x log 6.
- **Difficulty:**
  - Easy: aˣ = b
  - Medium: k·a^{bx + c} = d
  - Hard: exact answer with logs of a different base

### EL2 · Log equations with the laws of logs
- **Setup:** 2 log₃(4x + 5) − log₃(x + 3) = 2.
- **Asked:** solve, rejecting invalid roots.
- **Marks:** M1 power law, M1 combine, M1 remove logs, A1 quadratic, A1 valid root(s).
- **Answer type:** `set` of `exact`.
- **Common mistakes:** log(a) − log(b) = log(a − b); not rejecting a root that makes a log undefined.
- **Difficulty:**
  - Easy: log a + log b = c
  - Medium: power law and a constant
  - Hard: quadratic with one root rejected

### EL3 · Exponential equations reducible to quadratics or meeting curves
- **Setup:** 3^{2x+1} = 6 × 3ˣ, or 2^{2x} − 5·2ˣ + 4 = 0.
- **Asked:** exact x, or the intersection point as (log₃ a, b).
- **Marks:** M1 substitution, A1 roots in y, M1 back to x, A1.
- **Answer type:** `exact` / `tuple`.
- **Common mistakes:** 3^{2x+1} = 3·3^{2x} missed.
- **Difficulty:**
  - Easy: one exponent
  - Medium: quadratic in 2ˣ
  - Hard: intersection of two exponential curves

### EL4 · Write logs in terms of a or prove log relations
- **Setup:** log₄ x = a; or log a + log b = log(a + b).
- **Asked:** log₄(64x), log₄(√x/16) in terms of a; prove a = b/(b − 1).
- **Marks:** M1 laws, A1 each.
- **Answer type:** `expression` in a.
- **Common mistakes:** log₄ 64 = 16.
- **Difficulty:**
  - Easy: product with a power of the base
  - Medium: quotient and root
  - Hard: rearrange a relation

### EL5 · Graph of y = aˣ
- **Setup:** y = 3ˣ or y = 3^{−x} + k.
- **Asked:** sketch with intercept and asymptote.
- **Marks:** B1 shape, B1 intercept, B1 asymptote.
- **Answer type:** intercept `tuple`, asymptote `equation`; the sketch needs M-9.
- **Common mistakes:** asymptote y = 0 after a vertical shift.
- **Difficulty:**
  - Easy: y = aˣ
  - Medium: y = a^{−x}
  - Hard: y = aˣ + k

## What this means for the build

1. All types exist. Sketch: M-9.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 2H Exponentials, laws of logarithms and solving aˣ = b (5.1–5.3) | EL1, EL2, EL3, EL4, EL5 |
