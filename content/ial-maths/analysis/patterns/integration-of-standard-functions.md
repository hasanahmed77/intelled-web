# Pattern catalogue: Integrating standard functions (YMA01 P3, spec 3K)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WMA13: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Integrating standard functions appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | P3 | Q5 | 4 | SF1, SF2 |
| Jan 2026 | P3 | Q3 | 10 | SF1, SF3 |
| June 2026 | P3 | Q4 | 5 | SF2 |
| June 2026 | P3 | Q9 | 8+ | SF1 |

Not found: none.

## Patterns

### SF1 · Integrate eᵏˣ, 1/x, sin kx, cos kx
- **Setup:** a sum of standard functions, often after dividing
- **Asked:** the integral or a definite value
- **Marks:** M1 form, A1 A1, A1 exact
- **Answer type:** `expression` with `plusConstant`; `exact` for definite
- **Common mistakes:** ∫1/(2x) = ln 2x/2 vs ½ ln x (both fine) but ln(2x) without ½
- **Difficulty:**
  - Easy: sum of two
  - Medium: with coefficients
  - Hard: definite with exact ln answer

### SF2 · Integrate with trig identities
- **Setup:** sin²x, tan²x, (sin 3x + cos 3x)²
- **Asked:** the integral
- **Marks:** M1 identity, M1 integrate, A1
- **Answer type:** `expression` with `plusConstant`
- **Common mistakes:** sin²x = ½(1 + cos 2x)
- **Difficulty:**
  - Easy: cos²x
  - Medium: tan²x
  - Hard: squared sum

### SF3 · Recognition: f′/f and f′fⁿ
- **Setup:** x/(x² + 5), x(x² − 1)³
- **Asked:** the integral (or definite)
- **Marks:** M1 k ln(f) or k fⁿ⁺¹, A1
- **Answer type:** `expression` with `plusConstant`
- **Common mistakes:** wrong constant k
- **Difficulty:**
  - Easy: f′/f exact
  - Medium: f′fⁿ
  - Hard: definite with ln answer

## What this means for the build

1. All types exist.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 3K Integrating standard functions and by recognition (5.1, 5.2) | SF1, SF2, SF3 |
