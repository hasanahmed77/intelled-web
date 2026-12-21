# Pattern catalogue: Geometric sequences and series (YMA01 P2, spec 2F)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WMA12: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Geometric series appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | P2 | Q7(i) | 5 | GS1, GS3 |
| Oct 2025 | P2 | Q8 | 8 | GS4, GS2 |
| Jan 2026 | P2 | Q9(c)(d) | 5 | GS2, GS1 |
| June 2026 | P2 | Q3(a)(ii) | part | SE2 (sequences) |

## Patterns

### GS1 · Sum to infinity
- **Setup:** a convergent geometric series, or a model with a limit.
- **Asked:** S∞, or r/a from S∞ and another fact.
- **Marks:** M1 a/(1 − r), A1.
- **Answer type:** `number` / `exact`.
- **Common mistakes:** using r > 1.
- **Difficulty:**
  - Easy: a and r given
  - Medium: r from two terms
  - Hard: a and r from S∞ and S₂ (a quadratic)

### GS2 · Terms and sums in context (percentage decrease/increase)
- **Setup:** a quantity changing by a fixed percentage each year.
- **Asked:** the value in year n, a total over n years.
- **Marks:** M1 arⁿ⁻¹, A1; M1 sum formula, A1.
- **Answer type:** `number` (rounded as asked).
- **Common mistakes:** n vs n − 1 years; using 0.08 instead of 0.92.
- **Difficulty:**
  - Easy: one term
  - Medium: a sum
  - Hard: a sum of decayed barrels (series of different lengths)

### GS3 · Least n with logarithms
- **Setup:** a term or sum that must pass a threshold.
- **Asked:** the smallest n.
- **Marks:** M1 inequality, M1 logs, A1 integer n.
- **Answer type:** `number`.
- **Common mistakes:** not reversing the inequality when dividing by log r < 0.
- **Difficulty:**
  - Easy: term exceeds a value, r > 1
  - Medium: term below a value, r < 1
  - Hard: sum exceeds a value

### GS4 · Prove the sum formula
- **Setup:** first term a, ratio r.
- **Asked:** prove Sₙ = a(1 − rⁿ)/(1 − r).
- **Marks:** M1 writing Sₙ and rSₙ, M1 subtracting, A1 cso.
- **Answer type:** structured: `expression` for Sₙ − rSₙ, then the result; or `order` of proof steps (needed: none, `order` exists).
- **Common mistakes:** listing terms without the general last term.
- **Difficulty:** single level (Medium).

## What this means for the build

1. All types exist (`order` for proof steps).

## Spec coverage

| Spec point | Patterns |
|---|---|
| 2F Geometric sequences and series, sum to infinity (4.4) | GS1, GS2, GS3, GS4 |
