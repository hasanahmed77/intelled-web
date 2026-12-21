# Pattern catalogue: Integration (YMA01 P1, spec 1O)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WMA11: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Integration appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | P1 | Q3 | 5 | IG1 |
| May/June 2025 | P1 | Q8(c) | 4 | IG2 |
| Oct 2025 | P1 | Q2 | 5 | IG1 |
| Oct 2025 | P1 | Q8(c) | 4 | IG2 |
| Jan 2026 | P1 | Q1(b) | 3 | IG1 |
| Jan 2026 | P1 | Q8(c) | 4 | IG2 |
| June 2026 | P1 | Q1 | 5 | IG1 |
| June 2026 | P1 | Q8(b) | 5 | IG2 |

## Patterns

### IG1 · Indefinite integral of powers
- **Setup:** a sum of powers, often needing expanding or dividing first ((x + 2)²/√x, (3 − 2/x)²).
- **Asked:** the integral in simplest form.
- **Marks:** M1 xⁿ → xⁿ⁺¹, A1 A1 terms, A1 all simplified with + c.
- **Answer type:** `expression` with `plusConstant`, `form: "simplified"`.
- **Common mistakes:** no + c; integrating numerator and denominator separately.
- **Difficulty:**
  - Easy: polynomial with one negative power
  - Medium: fractional powers
  - Hard: expand a square or divide first

### IG2 · Find f(x) from f′(x) and a point
- **Setup:** f′(x) (constants found earlier) and a point on the curve.
- **Asked:** f(x).
- **Marks:** M1 integrate, A1 terms, M1 using the point for c, A1.
- **Answer type:** `expression` in x.
- **Common mistakes:** c left out; substituting the point into f′.
- **Difficulty:**
  - Easy: polynomial f′
  - Medium: fractional powers
  - Hard: a constant k in f′ found from a tangent first

## What this means for the build

1. All types exist (`expression` with `plusConstant`).

## Spec coverage

| Spec point | Patterns |
|---|---|
| 1O Indefinite integration of xⁿ and finding a curve from f′(x) (5.1, 5.2) | IG1, IG2 |
