# Pattern catalogue: The Periodic Table (4CH1, spec 1F)

Written 2026-12-22 from the Pearson papers and mark schemes in `sources/chemistry/` (May 2023 – Jun 2026, Papers 1, 1R, 2 and 2R; examiner reports only for May 2023). Past-paper parts were found by keyword search and grouped by pattern, then the mark schemes read for how marks are given. Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

Examined on: Paper 1 and Paper 2. Statements marked C in the specification are set on Paper 2 only.

## Where The Periodic Table appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May 2023 | P2 | Q1 (a) | 5 | PT1 |
| May 2023 | P2R | Q1 (b) | 4 | PT1 |
| May 2024 | P1 | Q3 (a) | 3 | PT1 |
| May 2024 | P1R | Q4 (c) | 2 | PT1, PT2 |
| May 2024 | P1R | Q9 (b) | 10 | PT1 |
| May 2024 | P2 | Q1 (a) | 4 | PT1 |
| May 2024 | P2R | Q1 (a) | 2 | PT1 |
| May 2025 | P1 | Q1 (b) | 4 | PT1 |
| May 2025 | P1R | Q5 | – | PT1 |
| May 2025 | P2R | Q1 (a) | 4 | PT1, PT2, PT3 |
| Nov 2025 | P1 | Q3 (a,c) | 10 | PT1 |
| Nov 2025 | P2 | Q2 (e) | 5 | PT1 |
| Jun 2026 | P1 | Q8 (a,c) | 7 | PT1, PT2 |
| Jun 2026 | P1R | Q1 (c) | 2 | PT1 |
| Jun 2026 | P2R | Q1 (c) | 2 | PT1, PT2 |

Not found: May 2023 P1; May 2023 P1R; Nov 2023 P1; Nov 2023 P2; Nov 2024 P1; Nov 2024 P2; May 2025 P2; Jun 2026 P2. Marks are the parts' marks; a question can mix topics.

## Patterns

### PT1 · Arrangement and electronic configuration
- **Setup:** Elements of the first 20.
- **Asked:** Give an electronic configuration (2.8.1); relate group and period to configuration; why elements in a group react similarly; identify an element from its configuration.
- **Marks:** B1 configuration; explanations: same number of outer electrons.
- **Answer type:** needed: `electron-config`; `choice`; `written`.
- **Common mistakes:** Writing 2.8.9 for potassium; confusing group and period.
- **Difficulty:**
  - Easy: configuration
  - Medium: group and period from configuration
  - Hard: why group members react alike

### PT2 · Metals, non-metals and oxides
- **Setup:** Elements with their positions, conductivity and the pH of their oxides.
- **Asked:** Classify as metal or non-metal; predict whether an oxide is acidic or basic.
- **Marks:** B1 per row.
- **Answer type:** `tick-table`; `choice`.
- **Common mistakes:** Basic oxides for non-metals.
- **Difficulty:**
  - Easy: classify by position
  - Medium: classify by properties
  - Hard: predict oxide character

### PT3 · Noble gases
- **Setup:** Helium, neon, argon.
- **Asked:** Explain why they are unreactive; give a use linked to it.
- **Marks:** B1 full outer shell, B1 does not lose/gain/share electrons.
- **Answer type:** `written`.
- **Common mistakes:** 'They have 8 electrons' for helium.
- **Difficulty:**
  - Easy: use
  - Medium: why unreactive
  - Hard: link to configuration

## What this means for the build

1. Needed: `electron-config`.
2. Typical marks: Paper 1, Paper 2 questions on this topic are usually 1–6 mark parts inside a longer question.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 1F The Periodic Table and electronic configuration (1.18–1.24) | PT1, PT2, PT3 |

## Templates (2026-12-22)

`content/chemistry/templates/p<n>/periodic-table/` (shared logic in `content/chemistry/lib/periodic-table.ts`): PT1–PT3 on both papers.

**Diagram questions (C-7, `release: 2`):** `table-outline` (papers 1 and 2).

**Skipped:** nothing.
