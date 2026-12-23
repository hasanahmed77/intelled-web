# Pattern catalogue: Ionic bonding (4CH1, spec 1K)

Written 2026-12-22 from the Pearson papers and mark schemes in `sources/chemistry/` (May 2023 – Jun 2026, Papers 1, 1R, 2 and 2R; examiner reports only for May 2023). Past-paper parts were found by keyword search and grouped by pattern, then the mark schemes read for how marks are given. Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

Examined on: Paper 1 and Paper 2. Statements marked C in the specification are set on Paper 2 only.

## Where Ionic bonding appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May 2023 | P1 | Q4 (a) | 4 | IB2 |
| May 2023 | P1 | Q5 (c) | 2 | IB1 |
| May 2023 | P1R | Q9 | – | IB1 |
| May 2023 | P1R | Q10 (a) | 4 | IB1, IB2 |
| May 2023 | P2 | Q4 (g) | 2 | IB1 |
| May 2023 | P2R | Q5 (d) | 1 | IB1 |
| Nov 2023 | P1 | Q8 (a) | 2 | IB1, IB3 |
| Nov 2023 | P2 | Q7 (b) | 4 | IB1, IB3 |
| May 2024 | P1 | Q4 (c) | 5 | IB1, IB3 |
| May 2024 | P1 | Q7 (b) | 2 | IB2 |
| May 2024 | P1R | Q9 (b) | 10 | IB1, IB2, IB3 |
| May 2024 | P2 | Q7 (a,b) | 6 | IB1, IB3 |
| May 2024 | P2R | Q6 (a) | 7 | IB1 |
| Nov 2024 | P1 | Q2 (c) | 1 | IB1 |
| Nov 2024 | P1 | Q6 (c) | 4 | IB1, IB2 |
| May 2025 | P1 | Q4 | – | IB1 |
| May 2025 | P1 | Q9 (a) | 9 | IB1, IB3 |
| May 2025 | P1R | Q5 (b) | 6 | IB1 |
| May 2025 | P2 | Q3 (c) | 3 | IB1 |
| Nov 2025 | P1 | Q8 | – | IB1 |
| Nov 2025 | P1 | Q9 (b) | 2 | IB2 |
| Nov 2025 | P2 | Q3 (d) | 4 | IB1 |
| Jun 2026 | P1 | Q2 (b) | 6 | IB1 |
| Jun 2026 | P1 | Q8 (c) | 5 | IB1, IB3 |
| Jun 2026 | P1R | Q2 (c) | 1 | IB1 |
| Jun 2026 | P1R | Q6 (b) | 6 | IB1 |
| Jun 2026 | P1R | Q9 (b) | 5 | IB1 |
| Jun 2026 | P2 | Q3 (b) | 5 | IB1 |

Not found: Nov 2024 P2; May 2025 P2R; Jun 2026 P2R. Marks are the parts' marks; a question can mix topics.

## Patterns

### IB1 · Forming ions and ionic formulae
- **Setup:** Metals and non-metals forming ions; a table of ions (including NH4+, OH−, NO3−, SO4²−, CO3²−).
- **Asked:** Give the charge of an ion; explain how it forms (electron loss/gain); write the formula of an ionic compound.
- **Marks:** B1 each; formula B1.
- **Answer type:** needed: `chem-formula` (ions with charge, compounds); `written`.
- **Common mistakes:** Writing Na2Cl; MgCl; forgetting brackets: CaOH2.
- **Difficulty:**
  - Easy: ion charges
  - Medium: formula of a compound
  - Hard: explain ion formation

### IB2 · Dot-and-cross diagrams
- **Setup:** Two elements forming an ionic compound.
- **Asked:** Draw the dot-and-cross diagram for the formation of the compound (outer shells, charges).
- **Marks:** M1 electron transfer/arrangement, M2 charges.
- **Answer type:** needed: drawing (dot-and-cross diagram); a word-choice description (electrons transferred, charges) as a stopgap.
- **Common mistakes:** Sharing electrons; wrong charges.
- **Difficulty:**
  - Easy: one electron transferred
  - Medium: two electrons
  - Hard: 1:2 ratio compound

### IB3 · Properties of ionic compounds
- **Setup:** Sodium chloride or magnesium oxide.
- **Asked:** Explain high melting points; explain conduction when molten or dissolved but not solid.
- **Marks:** Chains: giant lattice, strong electrostatic attraction between oppositely charged ions, much energy; ions free to move.
- **Answer type:** `written`.
- **Common mistakes:** 'Intermolecular forces' in an ionic lattice; 'electrons move' in molten ionic compounds.
- **Difficulty:**
  - Easy: property facts
  - Medium: explain melting point
  - Hard: explain conduction in each state

## What this means for the build

1. Needed: `chem-formula` (ions with charge, compounds).
2. Needed: drawing (dot-and-cross diagram).
3. Typical marks: Paper 1, Paper 2 questions on this topic are usually 1–6 mark parts inside a longer question.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 1K Ionic bonding (1.37–1.43) | IB1, IB2, IB3 |

## Templates (2026-12-22)

`content/chemistry/templates/p<n>/ionic-bonding/` (shared logic in `content/chemistry/lib/ionic-bonding.ts`): IB1–IB3 on both papers, on the `chem-formula` and `electron-config` answer types.

**Diagram questions (C-7, `release: 2`):** `ion-diagrams` (papers 1 and 2).

**Skipped:** drawing dot-and-cross diagrams (needs drawing, M-9); the ions' configurations and charges are asked instead.
