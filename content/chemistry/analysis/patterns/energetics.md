# Pattern catalogue: Energetics (4CH1, spec 3A, 3B)

Written 2026-12-22 from the Pearson papers and mark schemes in `sources/chemistry/` (May 2023 – Jun 2026, Papers 1, 1R, 2 and 2R; examiner reports only for May 2023). Past-paper parts were found by keyword search and grouped by pattern, then the mark schemes read for how marks are given. Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

Examined on: Paper 1 and Paper 2. Statements marked C in the specification are set on Paper 2 only.

## Where Energetics appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May 2023 | P1 | Q8 (c) | 7 | EN1, EN2 |
| May 2023 | P1R | Q11 (b,c,d) | 11 | EN2, EN1 |
| May 2023 | P2R | Q7 (b) | 5 | EN2, EN1, EN3 |
| Nov 2023 | P2 | Q4 (d) | 4 | EN2 |
| Nov 2023 | P2 | Q7 (d) | 6 | EN2, EN3 |
| May 2024 | P1 | Q2 (b) | 4 | EN1 |
| May 2024 | P1 | Q8 (c) | 3 | EN2 |
| May 2024 | P1 | Q10 (b,c) | 8 | EN1, EN2 |
| May 2024 | P1R | Q6 (b,c) | 9 | EN2, EN1 |
| May 2024 | P2 | Q7 (c) | 7 | EN2, EN3 |
| May 2024 | P2R | Q7 (b) | 8 | EN1, EN2, EN3 |
| Nov 2024 | P1 | Q9 (c) | 6 | EN1, EN2 |
| Nov 2024 | P2 | Q6 (b) | 9 | EN1, EN2, EN3 |
| May 2025 | P1 | Q10 (b) | 7 | EN2 |
| May 2025 | P1R | Q10 (a,b) | 11 | EN1, EN2 |
| May 2025 | P2 | Q2 (a,e) | 6 | EN1, EN2, EN3 |
| May 2025 | P2 | Q6 | – | EN2 |
| May 2025 | P2R | Q7 (b) | 8 | EN1, EN2, EN3 |
| Nov 2025 | P1 | Q7 (b,c) | 10 | EN1, EN2 |
| Nov 2025 | P2 | Q6 (b) | 5 | EN2, EN3 |
| Jun 2026 | P1 | Q2 (b) | 6 | EN1, EN3 |
| Jun 2026 | P2 | Q2 (e) | 5 | EN1 |
| Jun 2026 | P2 | Q5 (d) | 5 | EN1 |
| Jun 2026 | P2R | Q5 (b,c) | 11 | EN2, EN1, EN3 |
| Jun 2026 | P2R | Q7 | – | EN2 |

Not found: May 2023 P2; Nov 2023 P1; Jun 2026 P1R. Marks are the parts' marks; a question can mix topics.

## Patterns

### EN1 · Exothermic and endothermic
- **Setup:** Temperature changes for reactions.
- **Asked:** Classify reactions; explain from temperature change.
- **Marks:** B1 each.
- **Answer type:** `tick-table`; `choice`.
- **Common mistakes:** Endothermic means the mixture gets hot.
- **Difficulty:**
  - Easy: classify
  - Medium: explain
  - Hard: energy level description

### EN2 · Calorimetry and ΔH
- **Setup:** Masses and temperature rises from combustion or solution experiments.
- **Asked:** Calculate Q = mcΔT; ΔH per mole with sign; suggest improvements.
- **Marks:** Q: M1 A1; ΔH: M1 moles, M2 Q ÷ moles in kJ, A1 with sign.
- **Answer type:** `number` (units J/kJ, sign); `written`.
- **Common mistakes:** Using mass of the fuel in mcΔT; missing negative sign.
- **Difficulty:**
  - Easy: Q from data
  - Medium: ΔH with sign
  - Hard: evaluation

### EN3 · Energy level diagrams and bond energies (C)
- **Setup:** Bond energy tables.
- **Asked:** Calculate ΔH from bond energies; describe energy level diagrams; explain exothermic in bond terms.
- **Marks:** M1 bonds broken, M2 bonds made, M3 difference with sign.
- **Answer type:** `number` with working boxes; `written`; needed: drawing energy level diagrams.
- **Common mistakes:** Broken minus made reversed.
- **Difficulty:**
  - Easy: bond breaking/making
  - Medium: ΔH from bond energies
  - Hard: explain sign

## What this means for the build

1. Needed: drawing energy level diagrams.
2. Typical marks: Paper 1, Paper 2 questions on this topic are usually 1–6 mark parts inside a longer question.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 3A Exothermic and endothermic reactions, calorimetry and ΔH (3.1–3.4, 3.8) | EN1, EN2 |
| 3B Energy level diagrams and bond energies (3.5C–3.7C) | EN3 |

## Templates (2026-12-22)

`content/chemistry/templates/p<n>/energetics/` (shared logic in `content/chemistry/lib/energetics.ts`): EN1 and EN2 on both papers, EN3 on Paper 2.

**Diagram questions (C-7, `release: 2`):** `energy-levels` (paper 2); `thermometer-readings` (papers 1 and 2).

**Skipped:** drawing energy level diagrams (M-9); the products' level is asked as a choice.
