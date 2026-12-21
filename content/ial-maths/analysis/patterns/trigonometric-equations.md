# Pattern catalogue: Trigonometric identities and equations (YMA01 P2, spec 2I)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WMA12: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Trigonometric equations appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | P2 | Q8 | 8 | TE1, TE3 |
| Oct 2025 | P2 | Q5 | 9 | TE2, TE3 |
| Jan 2026 | P2 | Q8 | 10 | TE1, TE3 |
| June 2026 | P2 | Q2 | 6 | TE3, TE2 |

Every sitting: one question, 6–10 marks, degrees and radians.

## Patterns

### TE1 · Equations with a compound angle
- **Setup:** tan(2θ − 30°) = k, sin(x + π/3) = c, 4tan²(…) + 1 = 49.
- **Asked:** all solutions in an interval (degrees to 1 dp, or radians as kπ).
- **Marks:** M1 principal value, M1 adjusting the interval, M1 second solution, A1 A1 all and no extras.
- **Answer type:** `set` of `number` (dp) or `exact` (kπ).
- **Common mistakes:** not extending the interval for 2θ; extra solutions outside the range.
- **Difficulty:**
  - Easy: sin(x + a) = c
  - Medium: tan 2θ = c
  - Hard: squared function, ± values, compound angle

### TE2 · Equations using tan θ = sin θ / cos θ
- **Setup:** 4 tan θ + 5 sin θ = 0, sin(θ + 60°) = 4cos(θ + 60°).
- **Asked:** solve in an interval.
- **Marks:** M1 identity, M1 factorise (not divide by sin θ), A1 A1.
- **Answer type:** `set` of `number`.
- **Common mistakes** (reports): cancelling sin θ and losing sin θ = 0 solutions.
- **Difficulty:**
  - Easy: sin θ = k cos θ
  - Medium: tan θ with sin θ (factor)
  - Hard: compound angle

### TE3 · Equations using sin² + cos² = 1 (quadratic in sin or cos)
- **Setup:** 6cos²x + sin x − 5 = 0, 5 sin θ tan θ = cos θ + 4, 1 + sin²x + cos x = 0.
- **Asked:** solve.
- **Marks:** M1 identity, M1 three-term quadratic, M1 solve, A1, A1.
- **Answer type:** `set` of `number` / `exact`.
- **Common mistakes:** keeping cos x = 2; forgetting the second quadrant solution.
- **Difficulty:**
  - Easy: quadratic in sin x directly
  - Medium: needs sin² = 1 − cos²
  - Hard: tan written as sin/cos first, radians

## What this means for the build

1. All types exist.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 2I Trigonometric identities and equations in an interval (6.1, 6.2) | TE1, TE2, TE3 |
