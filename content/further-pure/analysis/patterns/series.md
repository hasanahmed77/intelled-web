# Pattern catalogue: Series (Σ notation, arithmetic and geometric) (4PM1, spec 5A–5B)

Written 2026-12-13 from the Pearson papers, mark schemes and examiner reports in `sources/further-pure/` (Nov 2023 – Nov 2026). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Series appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Nov 2023 | P1 | Q7 | 9 | SR3, SR4 (sum to infinity), SR5 (least n by logs) |
| Nov 2023 | P2 | Q8 | 10 | SR2 (S_n as Σ(Pr + Q)), SR6 (an equation in n) |
| May 2024 | P1 | Q3 | 6 | SR1 |
| May 2024 | P1 | Q8 | 9 | SR3, SR5 |
| May 2024 | P1R | Q5 | 7 | SR2 |
| May 2024 | P2R | Q8 | 14 | SR3 (U_n = A(4/5)^(n−1)), SR4 (why convergent), SR5 |
| Nov 2024 | P1 | Q2 | 6 | SR2 |
| Nov 2024 | P2 | Q7 (c)–(e) | 7 | SR3 (terms from the cubic's roots) |
| May 2025 | P1R | Q2 | 7 | SR2, SR5 (least n with a quadratic inequality) |
| May 2025 | P2 | Q4 | 6 | SR3 (second term negative picks r), SR4 |
| May 2025 | P2R | Q4 | 11 | SR1, SR3, SR4 (exact S∞) |
| Nov 2025 | P1 | Q4 | 8 | SR1 (Σ with a constant to find, partial sums, greatest n) |
| Nov 2025 | P2 | Q6 | 8 | SR3 (surd ratio), SR4 |
| May 2026 | P1 | Q7 | 13 | SR2, SR3 (an AP and a GP sharing terms) |
| May 2026 | P1R | Q2 | 10 | SR2, SR6 |
| May 2026 | P1R | Q11 | 11 | SR3, SR4, SR5 |
| May 2026 | P2 | Q1 | 4 | SR1 (a geometric Σ to infinity) |
| Nov 2026 | P1 | Q1 | 3 | SR1 |

Not found: May 2024 P2, Nov 2024 P1 (only Q2), May 2025 P1. Every sitting has at least one series question; most have two.

## Patterns

### SR1 · Evaluate a sum in Σ notation
- **Setup:** Σ from r = a to b of a linear expression (an AP), or of k·rⁿ (a GP, possibly to infinity).
- **Asked:** the value; or the greatest n with the partial sum below a limit; or a Σ starting at r = 21 (subtract two sums).
- **Marks:** M1 identify a, d (or a, r) and the number of terms, M1 the sum formula, A1. The "greatest n" version: M1 the inequality, M1 solve the quadratic, A1.
- **Answer type:** `number` (exact fractions for infinite GPs).
- **Common mistakes:** number of terms off by one (from r = 21 to 60 is 40 terms); the first term taken at r = 0 vs r = 1.
- **Difficulty:**
  - Easy: Σ from 1 to n of a linear term
  - Medium: Σ from a middle value; infinite geometric Σ
  - Hard: greatest n from an inequality

### SR2 · Find an arithmetic series from conditions
- **Setup:** two facts (third term and fifth term; sum of the first four and the fifth term; S_n given as an expression).
- **Asked:** a and d; S_n in a given form (n/2(…), or Σ(Pr + Q)); a later term or sum; the least n with S_n > k.
- **Marks:** M1 A1 each equation, M1 solve, A1 a and d; M1 A1 the requested sum or term.
- **Answer type:** `number` boxes for a, d, terms; `expression` for S_n in terms of n.
- **Common mistakes:** S_n = n/2(2a + nd) (should be (n − 1)d); taking n as a non-integer at the end.
- **Difficulty:**
  - Easy: two terms given
  - Medium: a sum and a term
  - Hard: S_n given as an expression in n; find U_n from it

### SR3 · Find a geometric series from conditions
- **Setup:** two terms (third and seventh, or first and third), or two sums, or two relations between U₁, U₂, U₃.
- **Asked:** r (two possible values, one chosen by a sign condition), a, a term or U_n in a given form.
- **Marks:** M1 divide the conditions to get r^k, A1 r (both values when even k), M1 A1 a.
- **Answer type:** `number` / `exact` (surd and fraction ratios), `set` when two r values are asked.
- **Common mistakes:** dividing the wrong way; taking only the positive root.
- **Difficulty:**
  - Easy: two terms, integer r
  - Medium: fractional r, two possible values
  - Hard: surd ratio, or sums rather than terms

### SR4 · Sum to infinity and convergence
- **Setup:** a GP with |r| < 1.
- **Asked:** S∞ (exact), why it converges (|r| < 1).
- **Marks:** M1 a/(1 − r), A1; B1 the reason.
- **Answer type:** `exact` (fractions, surds); the reason as a `text` choice (|r| < 1) or an inequality in r.
- **Common mistakes:** a/(r − 1); claiming convergence for r = −1.2.
- **Difficulty:**
  - Easy: r a simple fraction
  - Medium: r negative
  - Hard: surd r (rationalise the answer)

### SR5 · Least n by logarithms (or an inequality)
- **Setup:** S_n > k or U_n < k for a GP (or S_n > k for an AP, a quadratic inequality).
- **Asked:** the least n, "using logarithms".
- **Marks:** M1 the inequality with the sum formula, M1 rearrange to rⁿ < value, M1 take logs (direction change when log r < 0), A1 the bound, A1 least integer n.
- **Answer type:** `number` (integer), with a working box for the bound on n.
- **Common mistakes:** not reversing the inequality when dividing by log r (negative); rounding down instead of up.
- **Difficulty:**
  - Easy: U_n < k
  - Medium: S_n > k, r < 1
  - Hard: S_n > k for an AP (quadratic in n)

### SR6 · An equation linking sums and terms
- **Setup:** S_(2n) − 3U_n = value, or S_(n+3) = 4U₂₀ − 18.
- **Asked:** n.
- **Marks:** M1 substitute the formulas, M1 simplify to a quadratic, M1 solve, A1 (reject the negative or non-integer root).
- **Answer type:** `number`.
- **Common mistakes:** substituting n instead of 2n; keeping both roots.
- **Difficulty:**
  - Easy: linear in n
  - Medium: quadratic in n, one root rejected
  - Hard: an AP and a GP sharing terms

## What this means for the build

1. **Markable now:** all with `number`, `exact`, `set`, `expression`.
2. "Explain why G is convergent" can be a `text` answer with accepted forms, or an inequality |r| < 1.
3. **Typical marks:** 6–14, every sitting, often two questions.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 5A The ∑ notation | SR1, SR2 |
| 5B Arithmetic and geometric series | SR2, SR3, SR4, SR5, SR6 |
