# Pattern catalogue: Parametric equations (YMA01 P4, spec 4C)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WMA14: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Parametric equations appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | P4 | Q5(b) | 3 | PE1 |
| Oct 2025 | P4 | Q3 | 5 | PE1, PE2 |
| Oct 2025 | P4 | Q9(b) | 6 | PE3 |
| Jan 2026 | P4 | Q5(d) | 3 | PE2 |
| June 2026 | P4 | Q3(b)(c) | 5 | PE1, PE2 |

Not found: none.

## Patterns

### PE1 · Cartesian equation from parametric equations
- **Setup:** x = f(t), y = g(t) (algebraic, trig, exponential)
- **Asked:** y in terms of x in a stated form
- **Marks:** M1 eliminate t, A1
- **Answer type:** `expression` in x (or `equation`)
- **Common mistakes:** trig identities misused
- **Difficulty:**
  - Easy: t = x − 1 substitute
  - Medium: trig with sin²+cos²
  - Hard: double angle

### PE2 · Domain and range from the parameter range
- **Setup:** the parametric curve and a t interval
- **Asked:** the range of g (or domain of f)
- **Marks:** B1 B1
- **Answer type:** `inequality`
- **Common mistakes:** using t limits as x limits
- **Difficulty:**
  - Easy: linear
  - Medium: exponential
  - Hard: trig

### PE3 · Area under a parametric curve
- **Setup:** x = f(t), y = g(t), limits in x
- **Asked:** show area = ∫ y (dx/dt) dt with new limits, then evaluate exactly
- **Marks:** M1 y dx/dt, B1 limits, M1 integrate, A1
- **Answer type:** `exact`; structured box for the integrand
- **Common mistakes:** x limits not converted to t
- **Difficulty:**
  - Easy: polynomial in t
  - Medium: with eᵗ
  - Hard: trig

## What this means for the build

1. All types exist.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 4C Parametric equations and areas under parametric curves (3.1, 6.5) | PE1, PE2, PE3 |
