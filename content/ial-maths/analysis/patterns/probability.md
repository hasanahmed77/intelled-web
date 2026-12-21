# Pattern catalogue: Probability (YMA01 S1, spec 5F–5G)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WST01: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Probability appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | S1 | Q4 | 5 | PB2 |
| May/June 2025 | S1 | Q7 | 13 | PB3 |
| Oct 2025 | S1 | Q6 | 10 | PB1, PB2 |
| Oct 2025 | S1 | Q8 | 8 | PB3 |
| Jan 2026 | S1 | Q3 | 9 | PB1 |
| Jan 2026 | S1 | Q5 | 8 | PB3 |
| June 2026 | S1 | Q2 | 6 | PB3 |
| June 2026 | S1 | Q6 | 11 | PB1, PB2 |

Every sitting: two probability questions (a Venn diagram and a tree diagram), 15–20 marks.

## Patterns

### PB1 · Venn diagrams with probabilities or counts
- **Setup:** two or three events with some probabilities or counts, unknowns x, y, z
- **Asked:** complete the diagram, unknowns from conditions, probabilities of combined events
- **Marks:** M1 using totals, A1 each region, M1 A1 each probability
- **Answer type:** `venn` with `number`/`expression` regions; `number` for probabilities
- **Common mistakes:** double counting the intersection
- **Difficulty:**
  - Easy: two events, counts
  - Medium: three events with unknowns
  - Hard: conditional probabilities from the diagram

### PB2 · Conditional probability and independence
- **Setup:** P(A), P(B), P(A ∪ B) or P(A|B)
- **Asked:** P(A ∩ B), conditional probabilities, test independence
- **Marks:** M1 formula, A1; M1 compare, A1 conclusion
- **Answer type:** `number` (`exact` fractions with `decimalOk`); `choice` for independent/not
- **Common mistakes:** P(A|B) = P(A ∩ B)/P(A)
- **Difficulty:**
  - Easy: from a formula
  - Medium: from a Venn diagram
  - Hard: solve for unknowns with independence

### PB3 · Tree diagrams, with and without replacement
- **Setup:** a context with two or three stages
- **Asked:** complete the tree, probabilities of combined outcomes, a conditional probability, an equation for an unknown count
- **Marks:** B1 tree, M1 A1 each, M1 A1 conditional
- **Answer type:** `number`/`exact` boxes for branches and answers; an equation in n (`equation`)
- **Common mistakes:** without replacement denominators not reduced; 'at least one' as 1 − none missed
- **Difficulty:**
  - Easy: two stages with replacement
  - Medium: without replacement
  - Hard: unknown count from a given probability (quadratic)

## What this means for the build

1. All types exist (`venn` with number regions; tree branches as number boxes).

## Spec coverage

| Spec point | Patterns |
|---|---|
| 5F Elementary probability, sample spaces and Venn diagrams (3.1, 3.2) | PB1, PB2 |
| 5G Independence, tree diagrams and conditional probability (3.3, 3.4) | PB2, PB3 |
