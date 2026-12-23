# Pattern catalogue: Covalent bonding (4CH1, spec 1L)

Written 2026-12-22 from the Pearson papers and mark schemes in `sources/chemistry/` (May 2023 – Jun 2026, Papers 1, 1R, 2 and 2R; examiner reports only for May 2023). Past-paper parts were found by keyword search and grouped by pattern, then the mark schemes read for how marks are given. Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

Examined on: Paper 1 and Paper 2. Statements marked C in the specification are set on Paper 2 only.

## Where Covalent bonding appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May 2023 | P1 | Q3 | – | CB1, CB2 |
| May 2023 | P1R | Q8 (a,b,c) | 5 | CB3 |
| May 2023 | P1R | Q10 (d) | 5 | CB2 |
| Nov 2023 | P1 | Q3 (b) | 3 | CB2 |
| Nov 2023 | P1 | Q8 (a,b,c,d) | 9 | CB1, CB3 |
| Nov 2023 | P2 | Q7 (d) | 6 | CB1 |
| May 2024 | P1 | Q1 (a) | 5 | CB3, CB1 |
| May 2024 | P1R | Q11 (a,b,c) | 9 | CB1, CB3 |
| May 2024 | P2 | Q7 (a,b) | 6 | CB1 |
| Nov 2024 | P1 | Q2 (c) | 1 | CB1 |
| Nov 2024 | P1 | Q6 (c) | 4 | CB1 |
| May 2025 | P1 | Q8 (a,b) | 9 | CB1, CB3 |
| May 2025 | P1 | Q9 (a) | 9 | CB1 |
| May 2025 | P1R | Q8 (a,c) | 9 | CB1, CB3 |
| Jun 2026 | P1 | Q2 (b) | 6 | CB1 |
| Jun 2026 | P1R | Q2 (c) | 1 | CB2 |
| Jun 2026 | P1R | Q11 (b,c,d) | 10 | CB3 |
| Jun 2026 | P2 | Q3 (a) | 3 | CB1 |

Not found: May 2023 P2; May 2023 P2R; May 2024 P2R; Nov 2024 P2; May 2025 P2; May 2025 P2R; Nov 2025 P1; Nov 2025 P2; Jun 2026 P2R. Marks are the parts' marks; a question can mix topics.

## Patterns

### CB1 · Covalent bonds and dot-and-cross
- **Setup:** Simple molecules: H2, Cl2, H2O, CH4, NH3, HCl, O2, N2, CO2, C2H4.
- **Asked:** Define a covalent bond; count shared pairs; draw dot-and-cross diagrams.
- **Marks:** B1 definition (shared pair of electrons); diagram M1 bonding pairs, M2 non-bonding.
- **Answer type:** `written`; `number` (pairs); needed: drawing (dot-and-cross).
- **Common mistakes:** Transferring electrons; missing lone pairs.
- **Difficulty:**
  - Easy: definition
  - Medium: count pairs
  - Hard: diagram details

### CB2 · Simple molecular substances
- **Setup:** Small molecules and their melting/boiling points.
- **Asked:** Explain low melting and boiling points; explain the trend with molecule size.
- **Marks:** Weak intermolecular forces, little energy to overcome (not covalent bonds).
- **Answer type:** `written`.
- **Common mistakes:** 'Covalent bonds break' on boiling.
- **Difficulty:**
  - Easy: state facts
  - Medium: explain low boiling point
  - Hard: explain the trend

### CB3 · Giant covalent structures
- **Setup:** Diamond, graphite, C60.
- **Asked:** Explain hardness, high melting point, conduction in graphite, lubrication; compare structures.
- **Marks:** Point lists: each carbon bonded to 4 (diamond) or 3 (graphite); delocalised electrons; layers slide; C60 weak intermolecular forces.
- **Answer type:** `written`; `tick-table`.
- **Common mistakes:** Graphite conducts 'because of free ions'; layers held by covalent bonds.
- **Difficulty:**
  - Easy: match property
  - Medium: explain one property
  - Hard: compare two structures

## What this means for the build

1. Needed: drawing (dot-and-cross).
2. Typical marks: Paper 1, Paper 2 questions on this topic are usually 1–6 mark parts inside a longer question.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 1L Covalent bonding and giant covalent structures (1.44–1.51) | CB1, CB2, CB3 |

## Templates (2026-12-22)

`content/chemistry/templates/p<n>/covalent-bonding/` (shared logic in `content/chemistry/lib/covalent-bonding.ts`): CB1–CB3 on both papers.

**Diagram questions (C-7, `release: 2`):** `dot-and-cross` (papers 1 and 2); `giant-structures` (papers 1 and 2).

**Skipped:** drawing dot-and-cross diagrams (needs drawing, M-9); shared and non-bonding pairs are counted instead.
