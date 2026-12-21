# Pattern catalogue: Exponential growth and decay (YMA01 P3, spec 3J)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WMA13: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Exponential growth and decay appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | P3 | Q6 | 8 | EM1, EM2 |
| Oct 2025 | P3 | Q5 | 8 | EM1, EM3 |
| Jan 2026 | P3 | Q10 | 9 | EM2, EM3 |
| June 2026 | P3 | Q7 | 12 | EM1, EM2 |

Not found: none.

## Patterns

### EM1 · Initial values and constants of a model
- **Setup:** T = A + B e^{−kt}, N = a/(b + e^{−t})
- **Asked:** A, k from given values, the initial value
- **Marks:** B1; M1 ln, A1
- **Answer type:** `number` (sf)
- **Common mistakes:** using t = 1 for the initial value
- **Difficulty:**
  - Easy: initial value
  - Medium: k from a second value
  - Hard: both constants

### EM2 · Time for a value, rates of change
- **Setup:** the model
- **Asked:** the time when a value is reached, dN/dt at a time
- **Marks:** M1 rearrange with ln, A1; M1 differentiate, A1
- **Answer type:** `number`
- **Common mistakes:** rate given as a value of N
- **Difficulty:**
  - Easy: time to reach a value
  - Medium: rate at a time
  - Hard: when two models are equal

### EM3 · Long-term behaviour and limits
- **Setup:** the model as t → ∞
- **Asked:** the limiting value, a maximum, interpret
- **Marks:** B1, M1 A1
- **Answer type:** `number`, `choice`
- **Common mistakes:** limit of e^{−kt} taken as 1
- **Difficulty:**
  - Easy: limit
  - Medium: maximum of a logistic
  - Hard: compare two models

## What this means for the build

1. All types exist.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 3J Exponential growth and decay (4.4) | EM1, EM2, EM3 |
