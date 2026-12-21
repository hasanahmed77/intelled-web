# Pattern catalogue: Proof (YMA01 P2, spec 2A)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WMA12: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Proof appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | P2 | Q10 | 4 | PF1 |
| Oct 2025 | P2 | Q9(ii) | 5 | PF3 |
| Jan 2026 | P2 | Q6 | 8 | PF3, PF4 |
| June 2026 | P2 | Q4 | 6 | PF2, PF4 |

Proof is also asked inside other topics ("prove the sum formula" in geometric series, "prove C has no stationary points").

## Patterns

### PF1 · Proof by exhaustion over cases
- **Setup:** a statement about integers (m not a multiple of 3, n odd/even) and an expression such as m² + 3m + 2.
- **Asked:** prove by exhaustion.
- **Marks:** M1 the cases written algebraically (m = 3k + 1, 3k + 2), A1 one case expanded to 3(…), A1 the other, A1 conclusion.
- **Answer type:** structured: an `expression` box per case for the value of the expression written as 3 × (…) (the bracket in terms of k), then a `choice` conclusion. Free-form proof text is not marked.
- **Common mistakes:** checking a few numbers only (not a proof); missing a case.
- **Difficulty:**
  - Easy: odd/even, two cases, result divisible by 2
  - Medium: remainders mod 3
  - Hard: the expression factorises and the factor argument is needed

### PF2 · Disproof by counter-example
- **Setup:** a claim "f(n) is prime/a perfect square/cube for all positive integers n".
- **Asked:** show by counter-example that it is false.
- **Marks:** M1 trying a value, A1 a correct counter-example with its value, A1 the statement that it isn't prime/cube.
- **Answer type:** `number` for the smallest n that fails (the claim holds below it, so this has one answer), plus `number` for f(n).
- **Common mistakes:** giving an n that does satisfy the claim; no conclusion.
- **Difficulty:**
  - Easy: n² − n + k prime fails at n = k
  - Medium: the first failure is at n = 3 or 4
  - Hard: a cubic that is a perfect cube for small n

### PF3 · Algebraic proof by completing the square or factorising
- **Setup:** an inequality for all real x ((x + 1)² > 6x − 4), "p² − q² is a multiple of 8 for consecutive odd numbers", "the curve has no stationary points" (dy/dx > 0), log proofs.
- **Asked:** prove it.
- **Marks:** M1 rearrange, M1 complete the square (or write p = 2n + 1, q = 2n − 1), A1 a form that is clearly positive / a multiple, A1 conclusion.
- **Answer type:** structured: the rearranged expression as completed square (`expression`), its minimum value (`number`), and a `choice` for the conclusion.
- **Common mistakes:** using the discriminant without saying the quadratic is always positive; starting from the conclusion.
- **Difficulty:**
  - Easy: x² + bx + c > 0 with a negative discriminant
  - Medium: rearrange first
  - Hard: the dy/dx of a cubic is positive for all x

### PF4 · Consecutive or general integers
- **Setup:** consecutive odd/even numbers, or n and n + 1.
- **Asked:** prove a divisibility fact.
- **Marks:** M1 algebraic representation, M1 expand, A1 factor shown, A1 conclusion.
- **Answer type:** `expression` for the simplified difference in n, then `number` for the factor (8, 4…), and a `choice` conclusion.
- **Common mistakes:** using the same letter for both numbers with numeric examples.
- **Difficulty:**
  - Easy: sum of two consecutive odd numbers
  - Medium: difference of squares of consecutive odds
  - Hard: product of three consecutive integers

## What this means for the build

1. Full written proofs can't be marked by the engine: needed: a proof answer type (M-18-style backlog story) if we want free-form proofs. Until then proofs are asked as structured steps (`expression`, `number`, `choice`), which follow Pearson's method marks.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 2A Proof by exhaustion and disproof by counter-example (1.1–1.3) | PF1, PF2, PF3, PF4 |
