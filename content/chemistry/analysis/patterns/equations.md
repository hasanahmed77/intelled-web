# Pattern catalogue: Chemical equations (4CH1, spec 1G)

Written 2026-12-22 from the Pearson papers and mark schemes in `sources/chemistry/` (May 2023 – Jun 2026, Papers 1, 1R, 2 and 2R; examiner reports only for May 2023). Past-paper parts were found by keyword search and grouped by pattern, then the mark schemes read for how marks are given. Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

Examined on: Paper 1 and Paper 2. Statements marked C in the specification are set on Paper 2 only.

## Where Chemical equations appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May 2023 | P1 | Q6 (a) | 4 | CE2 |
| May 2023 | P1R | Q10 (c) | 4 | CE2 |
| May 2023 | P2 | Q3 (a) | 2 | CE2 |
| May 2023 | P2 | Q4 (g) | 2 | CE2, CE3 |
| Nov 2023 | P1 | Q1 (c) | 2 | CE2 |
| Nov 2023 | P1 | Q3 (c) | 4 | CE2 |
| Nov 2023 | P1 | Q5 (b) | 3 | CE2 |
| Nov 2023 | P2 | Q5 (a) | 4 | CE2 |
| May 2024 | P1 | Q2 (a) | 5 | CE1, CE2 |
| May 2024 | P1 | Q8 (e) | 4 | CE2 |
| May 2024 | P1R | Q12 (a) | 1 | CE2 |
| May 2024 | P2 | Q5 (c) | 1 | CE2 |
| May 2024 | P2R | Q3 (b) | 3 | CE2 |
| May 2024 | P2R | Q4 (c) | 4 | CE2 |
| May 2024 | P2R | Q7 (c) | 3 | CE2 |
| Nov 2024 | P1 | Q1 (c) | 1 | CE2 |
| Nov 2024 | P1 | Q9 (d) | 4 | CE2 |
| Nov 2024 | P1 | Q10 (a) | 4 | CE2 |
| May 2025 | P1 | Q4 (c) | 1 | CE2 |
| May 2025 | P1 | Q7 (a) | 2 | CE2 |
| May 2025 | P1R | Q5 (b) | 6 | CE2, CE3 |
| May 2025 | P2R | Q4 (a) | 7 | CE2 |
| May 2025 | P2R | Q6 (c) | 7 | CE2 |
| Nov 2025 | P1 | Q1 (b) | 2 | CE2 |
| Nov 2025 | P1 | Q4 (c) | 4 | CE2 |
| Nov 2025 | P1 | Q6 (b) | 3 | CE2 |
| Jun 2026 | P1 | Q2 (a,b) | 14 | CE1, CE2 |
| Jun 2026 | P1R | Q8 (c) | 3 | CE2 |
| Jun 2026 | P1R | Q9 (b) | 5 | CE2, CE3 |
| Jun 2026 | P1R | Q10 (a) | 2 | CE1, CE2 |
| Jun 2026 | P2 | Q5 (a) | 2 | CE2 |

Not found: May 2023 P2R; Nov 2024 P2; May 2025 P2; Nov 2025 P2; Jun 2026 P2R. Marks are the parts' marks; a question can mix topics.

## Patterns

### CE1 · Word equations
- **Setup:** A described reaction (metal with acid, combustion, neutralisation).
- **Asked:** Write the word equation.
- **Marks:** M1 reactants, M2 products.
- **Answer type:** needed: `word-equation`.
- **Common mistakes:** Missing water or hydrogen; 'carbon dioxide' as a reactant.
- **Difficulty:**
  - Easy: one-step reaction
  - Medium: acid reactions
  - Hard: from a description in a practical

### CE2 · Balancing and state symbols
- **Setup:** A partly given equation or a described reaction.
- **Asked:** Balance an equation; add state symbols; write the full equation for a described reaction.
- **Marks:** M1 all formulae correct, M2 balancing (multiples and fractions allowed); or M1 equation correct and balanced, M2 state symbols.
- **Answer type:** needed: `chem-equation` (formulae, balance and state symbols marked separately).
- **Common mistakes:** Changing subscripts to balance; (aq) for water; missing state symbols.
- **Difficulty:**
  - Easy: balance given formulae
  - Medium: add state symbols
  - Hard: write full equation with states

### CE3 · Ionic equations
- **Setup:** Neutralisation, precipitation or displacement in solution.
- **Asked:** Write the ionic equation; identify spectator ions.
- **Marks:** M1 species, M2 balanced with charges; states.
- **Answer type:** needed: `chem-equation` with `ionic`.
- **Common mistakes:** Including spectator ions; unbalanced charge.
- **Difficulty:**
  - Easy: neutralisation
  - Medium: precipitation
  - Hard: displacement

## What this means for the build

1. Needed: `chem-equation` (formulae, balance and state symbols marked separately).
2. Needed: `chem-equation` with `ionic`.
3. Needed: `word-equation`.
4. Typical marks: Paper 1, Paper 2 questions on this topic are usually 1–6 mark parts inside a longer question.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 1G Word and balanced equations with state symbols (1.25) | CE1, CE2, CE3 |

## Templates (2026-12-22)

`content/chemistry/templates/p<n>/equations/` (shared logic in `content/chemistry/lib/equations.ts`): CE1–CE3 on both papers, on the `word-equation` and `chem-equation` answer types (M-21).

**Skipped:** nothing.
