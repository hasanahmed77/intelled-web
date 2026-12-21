# Pattern catalogue: Discrete random variables (YMA01 S1, spec 5J–5L)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WST01: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Discrete random variables appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | S1 | Q1 | 9 | DV1, DV2 |
| Oct 2025 | S1 | Q3 | 4 | DV3 |
| Oct 2025 | S1 | Q4 | 9 | DV1, DV2 |
| Jan 2026 | S1 | Q4 | 9 | DV1, DV2 |
| Jan 2026 | S1 | Q6 | 7 | DV3 |
| June 2026 | S1 | Q1 | 3 | DV2 |
| June 2026 | S1 | Q4 | 8 | DV1, DV2 |

Not found: none.

## Patterns

### DV1 · Probability distributions and cumulative distribution functions
- **Setup:** a table with unknowns a, b, or F(x) values
- **Asked:** the unknowns (Σp = 1, E(X) given), F(x), probabilities of inequalities in X
- **Marks:** M1 equations, A1 A1; B1 F; M1 A1
- **Answer type:** `number`
- **Common mistakes:** F(3.5) taken as P(X = 3.5); inequality in X solved wrongly
- **Difficulty:**
  - Easy: Σp = 1
  - Medium: with E(X) given
  - Hard: from F to p

### DV2 · Expectation and variance, E(aX + b), Var(aX + b)
- **Setup:** the distribution
- **Asked:** E(X), E(X²), Var(X), E(aX + b), Var(aX + b)
- **Marks:** M1 A1 each
- **Answer type:** `number`
- **Common mistakes:** Var(5 − 2X) = −2²…; adding b to the variance
- **Difficulty:**
  - Easy: E(X)
  - Medium: Var(X)
  - Hard: Var(a − bX)

### DV3 · Discrete uniform distribution
- **Setup:** a fair die or X uniform on 1..n
- **Asked:** probability function, name, E and Var, probabilities
- **Marks:** B1, M1 A1
- **Answer type:** `number`, `choice` for the name
- **Common mistakes:** (n² − 1)/12 forgotten
- **Difficulty:**
  - Easy: fair die
  - Medium: uniform on 1..n
  - Hard: with a linear function and an unknown a

## What this means for the build

1. All types exist.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 5J Discrete random variables: probability and cumulative distribution functions (5.1, 5.2) | DV1 |
| 5K Expectation and variance, E(aX + b) and Var(aX + b) (5.3) | DV2 |
| 5L The discrete uniform distribution (5.4) | DV3 |
