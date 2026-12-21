# Pattern catalogue: Sequences and arithmetic series (YMA01 P2, spec 2D–2E)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WMA12: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Sequences and arithmetic series appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | P2 | Q7(ii) | 4 | AS3 |
| Oct 2025 | P2 | Q1 | 4 | AS1 |
| Jan 2026 | P2 | Q9(a)(b) | 5 | AS2 |
| June 2026 | P2 | Q3 | 9 | SE1, SE2 |

## Patterns

### AS1 · nth term and sum of an arithmetic series
- **Setup:** the first terms of an arithmetic series.
- **Asked:** a given term, the sum of the first n terms.
- **Marks:** M1 a + (n − 1)d, A1; M1 sum formula, A1.
- **Answer type:** `number`.
- **Common mistakes:** n instead of n − 1; d with the wrong sign for decreasing series.
- **Difficulty:**
  - Easy: positive d
  - Medium: negative d, fractional terms
  - Hard: find n from a sum (quadratic in n)

### AS2 · Arithmetic models in context
- **Setup:** an amount changing by a fixed amount each year, with two facts (e.g. year 1 and the total).
- **Asked:** a year's amount, a total, the year a condition is met.
- **Marks:** M1 forming equations, M1 solving, A1.
- **Answer type:** `number`.
- **Common mistakes:** confusing term and sum.
- **Difficulty:**
  - Easy: a and d given
  - Medium: two facts give a and d
  - Hard: the first year the total exceeds a value

### AS3 · Greatest sum / Σ notation
- **Setup:** a decreasing arithmetic series, or Σ (a + br) from r = 1 to n.
- **Asked:** the greatest value of Sₙ, or evaluate the sum.
- **Marks:** M1 the last positive term (or a quadratic in n), M1 sum, A1.
- **Answer type:** `number`.
- **Common mistakes:** including the first negative term; Σ starting at r = 0.
- **Difficulty:**
  - Easy: evaluate Σ
  - Medium: Σ with a fraction
  - Hard: greatest sum

### SE1 · Recurrence relations and periodic sequences
- **Setup:** u_{n+1} = f(uₙ) with a first term, possibly periodic, or with a constant k.
- **Asked:** terms, k from a condition, Σ of a periodic sequence, increasing/decreasing/periodic.
- **Marks:** M1 applying the rule, A1; M1 using the period for a sum, A1.
- **Answer type:** `number`, `choice` for "increasing/decreasing/periodic".
- **Common mistakes:** starting the index wrongly.
- **Difficulty:**
  - Easy: terms of a recurrence
  - Medium: find k from u₃
  - Hard: sum of a periodic sequence over many terms

### SE2 · Decide whether a sequence can be arithmetic or geometric
- **Setup:** some terms of a sequence with one missing.
- **Asked:** decide arithmetic/geometric with reasoning; the missing term.
- **Marks:** M1 checking differences/ratios, A1 conclusion each, A1 the term.
- **Answer type:** `choice` (possible / not possible) and `number`.
- **Common mistakes:** checking only one gap.
- **Difficulty:**
  - Easy: clearly arithmetic
  - Medium: geometric with negative ratio
  - Hard: neither, then a recurrence decides it

## What this means for the build

1. All types exist.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 2D Sequences: nth term, recurrence relations, increasing, decreasing and periodic (4.1, 4.3) | SE1, SE2 |
| 2E Arithmetic sequences and series, Σ notation (4.2) | AS1, AS2, AS3 |
