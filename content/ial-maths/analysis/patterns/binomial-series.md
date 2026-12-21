# Pattern catalogue: Binomial series (YMA01 P4, spec 4D)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WMA14: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Binomial series appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | P4 | Q8 | 9 | BS1, BS3 |
| Oct 2025 | P4 | Q1 | 8 | BS1, BS2 |
| Jan 2026 | P4 | Q1 | 7 | BS2 |
| June 2026 | P4 | Q1(b)(c) | 6 | BS1 |

Not found: none.

## Patterns

### BS1 · Expand (a + bx)ⁿ for rational n
- **Setup:** (4 − 3x)^{−1/2}, (1 + 2x)^{1/3}
- **Asked:** first terms and validity
- **Marks:** M1 take a out, M1 coefficients, A1 A1, B1 |x| < a/b
- **Answer type:** `expression` (truncated), `inequality` for validity
- **Common mistakes:** aⁿ not applied; validity |x| < b/a
- **Difficulty:**
  - Easy: (1 + bx)ⁿ
  - Medium: (a + bx)ⁿ
  - Hard: a product with another expansion

### BS2 · Unknown a and n from coefficients
- **Setup:** (1 + ax)ⁿ with given terms
- **Asked:** a, n, later coefficients
- **Marks:** M1 equations, M1 solve, A1 A1
- **Answer type:** `number`/`exact`
- **Common mistakes:** n(n − 1)/2 omitted
- **Difficulty:**
  - Easy: a from one term
  - Medium: n and a
  - Hard: then validity

### BS3 · Approximation with a chosen x
- **Setup:** the expansion
- **Asked:** an estimate of a root or fraction
- **Marks:** M1 substitute, A1
- **Answer type:** `exact` (fraction) or `number`
- **Common mistakes:** x outside validity
- **Difficulty:**
  - Easy: given x
  - Medium: choose x
  - Hard: percentage error

## What this means for the build

1. All types exist.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 4D Binomial series for any rational n (4.1) | BS1, BS2, BS3 |
