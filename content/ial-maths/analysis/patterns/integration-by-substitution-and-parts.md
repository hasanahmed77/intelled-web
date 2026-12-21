# Pattern catalogue: Integration by substitution and by parts (YMA01 P4, spec 4H)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WMA14: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Integration by substitution and by parts appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | P4 | Q7 | 8 | SB1 |
| May/June 2025 | P4 | Q9(b) | 3 | BP1 |
| Oct 2025 | P4 | Q6 | 6 | SB1 |
| Jan 2026 | P4 | Q4 | 7 | SB1 |
| June 2026 | P4 | Q7 | 9 | BP1, SB1 |

Not found: none.

## Patterns

### SB1 · Integration by a given substitution
- **Setup:** u = tan x, u = 3 + cos θ, u = eˣ, 2x = sin u
- **Asked:** transform, then evaluate exactly
- **Marks:** M1 du/dx, M1 full substitution with limits, M1 integrate, A1
- **Answer type:** `exact`; `expression` for the transformed integrand
- **Common mistakes:** dx not replaced; limits unchanged
- **Difficulty:**
  - Easy: polynomial in u
  - Medium: trig substitution
  - Hard: result to simplify to a + b ln c

### BP1 · Integration by parts
- **Setup:** x eˣ, x² sin x, ln x, x ln x
- **Asked:** the integral or exact definite value
- **Marks:** M1 parts formula, A1, M1 second application, A1
- **Answer type:** `expression` with `plusConstant`; `exact`
- **Common mistakes:** sign errors; choosing u = eˣ
- **Difficulty:**
  - Easy: x eˣ
  - Medium: x² eˣ (twice)
  - Hard: ln x with limits

## What this means for the build

1. All types exist.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 4H Integration by substitution and by parts (6.2) | SB1, BP1 |
