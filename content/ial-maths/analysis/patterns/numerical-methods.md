# Pattern catalogue: Numerical methods (YMA01 P3, spec 3L)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WMA13: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Numerical methods appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | P3 | Q7 | 9 | NM1, NM2, NM3 |
| Oct 2025 | P3 | Q2 | 7 | NM1, NM2 |
| Jan 2026 | P3 | Q1 | 6 | NM1, NM2 |
| June 2026 | P3 | Q1 | 8 | NM1, NM2 |

Every sitting: one question, 6–9 marks, usually question 1 or 2.

## Patterns

### NM1 · Show a root lies in an interval
- **Setup:** a continuous f and an interval
- **Asked:** show a sign change (with values)
- **Marks:** M1 both values, A1 sign change and conclusion
- **Answer type:** structured: `number` for f(a) and f(b) (dp), `choice` conclusion
- **Common mistakes:** not stating continuity
- **Difficulty:**
  - Easy: polynomial
  - Medium: with ln or e
  - Hard: with trig (radians)

### NM2 · Iteration x_{n+1} = g(xₙ)
- **Setup:** an iteration formula and x₁
- **Asked:** x₂, x₃, the root to n dp
- **Marks:** M1 A1 x₂, A1 root
- **Answer type:** `number` (dp)
- **Common mistakes:** degree mode for trig
- **Difficulty:**
  - Easy: polynomial
  - Medium: with roots
  - Hard: trig

### NM3 · Rearrange f(x) = 0 into x = g(x), justify accuracy
- **Setup:** f(x) = 0
- **Asked:** show it can be written as given; choose an interval to show a root to n dp
- **Marks:** M1 A1; M1 A1 interval
- **Answer type:** `expression`; `number` for the bounds
- **Common mistakes:** interval not straddling the rounding boundary
- **Difficulty:**
  - Easy: rearrange
  - Medium: rearrange with ln
  - Hard: interval to justify 3 dp

## What this means for the build

1. All types exist.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 3L Locating roots and iteration (6.1, 6.2) | NM1, NM2, NM3 |
