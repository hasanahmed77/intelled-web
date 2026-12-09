# Pattern catalogue: Sequences (4MB1, spec 3L)

Written 2026-12-09 from the Pearson papers, mark schemes and examiner reports in `sources/maths-b/`. Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Sequences appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| 2025-05 | 1 | 2 | 2 | SQ1 (first three terms from a linear nth term with a negative coefficient) |
| 2025-05 | 2R | 4 | 7 | SQ1 (difference of two terms, quadratic nth term), SQ4 (term-to-term rule with algebraic terms, find the multiplier) |
| 2025-11 | 1 | 1 | 2 | SQ1 (difference of two consecutive terms, quadratic nth term) |
| 2026-05 | 1 | 18 | 6 | SQ1 (sum of two terms), SQ2 (nth term from five terms), SQ3 (why no number is in both sequences) |
| 2026-11 | 1 | 5 | 2 | SQ1 (three consecutive terms from a linear nth term) |

Not found: 2024-11 P1, 2024-11 P2, 2025-05 P1R, 2025-05 P2, 2025-11 P2, 2026-05 P1R, 2026-05 P2, 2026-05 P2R, 2026-11 P2.

## Patterns

### SQ1 · Terms from the nth term
- **Setup:** the nth term as a linear or quadratic expression in n.
- **Asked:** write down given terms (the first three, or three consecutive ones), or the sum or difference of two named terms.
- **Marks:** 2 marks. Listing terms: B2 all correct (B1 for two correct). Sum/difference: M1 for finding both terms (may be implied), A1 for the answer (a difference may be given either way round, so ± accepted).
- **Answer type:** tuple of numbers (terms in order); number for a sum or difference (difference: accept the negative too).
- **Common mistakes:** finding the terms but not the difference; squaring before multiplying wrongly (2n² read as (2n)²); a negative coefficient giving terms that go the wrong way.
- **Difficulty:**
  - Easy: linear nth term, first three terms.
  - Medium: linear with a negative coefficient, or sum/difference of two terms.
  - Hard: quadratic nth term, difference of two terms.

### SQ2 · Find the nth term of an arithmetic sequence
- **Setup:** the first four or five terms of an arithmetic sequence (increasing or decreasing).
- **Asked:** a formula for the nth term; sometimes then a later term or whether a number is a term.
- **Marks:** B2 for dn + c (oe), B1 for dn + k with the right d.
- **Answer type:** expression in n; we use a `final`-style split: box for the common difference (B1) and the expression (B2 overall).
- **Common mistakes:** writing n + d; the zeroth term wrong; giving "add d" (a term-to-term rule) instead of a formula.
- **Difficulty:** Easy: positive difference, whole numbers. Medium: decreasing sequence. Hard: fractional or decimal terms, or a follow-up (the 50th term, which term is N).

### SQ3 · Is this number a term?
- **Setup:** an arithmetic sequence (given or from SQ2) and a number, or two sequences.
- **Asked:** is N a term (and which), or show no number is in both (e.g. one is always odd, the other always even; or remainders differ).
- **Marks:** M1 forming dn + c = N, A1 conclusion with a reason (n not a whole number). Explanations: B1 with a correct reason.
- **Answer type:** we ask for n from dn + c = N (number, exact), then a yes/no (text) with the reason in the explanation; for two sequences we ask for the remainder/parity facts as numbers instead of free text.
- **Difficulty:** Medium/Hard only.

### SQ4 · Term-to-term rules
- **Setup:** a rule "multiply the previous term by d then add k", or "add d", with terms given as numbers or algebraic expressions.
- **Asked:** the next terms; or the unknown multiplier/constant from given terms (Paper 2: terms in x, two equations, eliminate to a quadratic; 5 marks).
- **Marks:** M1 forming the relationships, M1 rearranging/eliminating, M1 a quadratic, A1 values, A1 the one that fits a given condition.
- **Answer type:** numbers; working boxes for the equations (expression or equation).
- **Common mistakes:** treating the terms as arithmetic or geometric; applying the rule without equating to the next term.
- **Difficulty:** Easy: continue a sequence with a given rule. Medium: find the next terms and a missing earlier term. Hard: unknown d and k from three numerical terms (simultaneous), or algebraic terms (Paper 2).

### SQ5 · Recognise and continue sequences
- **Setup:** square, cube, triangular numbers, or a sequence with a common difference.
- **Asked:** the next term(s) and the rule (spec 3L; not seen as its own question in these sittings, so written from the specification).
- **Marks:** B1 per term.
- **Answer type:** tuple of numbers.
- **Difficulty:** Easy only (common integer sequences and simple differences).

## What this means for the build

1. All answer types exist: number, tuple, expression (nth term in n), text (yes/no).
2. A "difference" answer either way round: a `number` box with a common error or a second accepted value; we ask for "the 7th term minus the 3rd term" to make the sign definite.
3. No diagrams needed.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 3L Sequences | SQ1, SQ2, SQ3, SQ4, SQ5 |
