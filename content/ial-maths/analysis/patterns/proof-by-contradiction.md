# Pattern catalogue: Proof by contradiction (YMA01 P4, spec 4A)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WMA14: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Proof by contradiction appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | P4 | Q10 | 4 | PC2 |
| Oct 2025 | P4 | Q10 | 5 | PC1, PC2 |
| Jan 2026 | P4 | Q3 | 5 | PC3 |
| June 2026 | P4 | Q2(b) | 4 | PC4 |

Every sitting: one proof by contradiction, 4–5 marks, often the last question.

## Patterns

### PC1 · Negate a statement / state the assumption
- **Setup:** a statement (if x² is even then x is even; there is no greatest prime)
- **Asked:** the assumption that starts the proof, or whether a converse is true
- **Marks:** B1
- **Answer type:** `choice` of the correct negation from options (wrong options: common faulty negations)
- **Common mistakes:** negating the conclusion only partly
- **Difficulty:**
  - Easy: negate 'for all'
  - Medium: negate an implication
  - Hard: converse true or false

### PC2 · Contradiction for an inequality or trig statement
- **Setup:** e.g. for 90° < x < 180°, sin x − cos x ≥ 1; √2 irrational
- **Asked:** complete the proof
- **Marks:** B1 assumption, M1 algebra (square both sides), A1 contradiction, A1 conclusion
- **Answer type:** structured: `choice` assumption, `expression` for the key derived result, `gaps` for the contradiction and conclusion
- **Common mistakes:** not stating the assumption; squaring without care of signs
- **Difficulty:**
  - Easy: √2 irrational in gap form
  - Medium: trig inequality
  - Hard: number theory (no integers with x² − y² = k)

### PC3 · Contradiction with factorising (no integer solutions)
- **Setup:** x² − y² = 2 or similar
- **Asked:** factorise and prove no positive integers satisfy it
- **Marks:** M1 factorise, M1 cases of factor pairs, A1 contradiction, A1 conclusion
- **Answer type:** structured: `expression` (factorised, `form: "factorised"`), `gaps` for the cases and conclusion
- **Common mistakes:** only testing one factor pair
- **Difficulty:**
  - Easy: x² − y² = 1
  - Medium: x² − y² = 2 (parity)
  - Hard: x² − y² = 6 or 10

### PC4 · Lines that do not intersect
- **Setup:** two vector lines
- **Asked:** prove by contradiction they don't meet
- **Marks:** B1 assumption, M1 equations, A1 inconsistent, A1 conclusion
- **Answer type:** structured: `tuple` for λ, μ from two components, `number` for the third check, `choice` conclusion
- **Common mistakes:** solving all three equations at once
- **Difficulty:**
  - Easy: given parameters
  - Medium: find parameters
  - Hard: non-parallel and skew

## What this means for the build

1. Free-form proofs need a proof answer type; until then proofs are asked as structured steps with `choice`, `gaps`, `expression` (needed: proof answer type for free text — backlog).

## Spec coverage

| Spec point | Patterns |
|---|---|
| 4A Proof by contradiction (1.1) | PC1, PC2, PC3, PC4 |
