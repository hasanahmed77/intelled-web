# Pattern catalogue: The journal (4AC1 Paper 1, spec 2G)

Written 2026-12-23 from the Pearson papers, mark schemes and examiner reports in `sources/accounting/` (June 2023 to June 2026; for November 2024 the archive has only the examiner reports). Patterns are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where The journal appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| June 2023 | P1R | Q10 | 1 | JO1 |
| June 2024 | P1 | Q13(a) | 2 | JO2 |
| June 2024 | P1 | Q17(a) | 7 | JO3 |
| June 2024 | P1R | Q13(b) | 4 | JO1 |
| June 2025 | P1 | Q14(b) | 3 | JO2 |
| June 2025 | P1R | Q14(a) | 6 | JO3 |
| Nov 2025 | P1 | Q11(b) | 4 | JO1 |
| June 2026 | P1R | Q16(c) | 2 | JO2 |

Not found: June 2023 P1, Nov 2023 P1, June 2026 P1.

## Patterns

### JO1 · Debit which, credit which?
- **Setup:** a transaction not in another book.
- **Asked:** account to debit and account to credit.
- **Marks:** 1 mark each.
- **Answer type:** `choice`; `gaps`
- **Common mistakes:** reversing the two; crediting sales for goods the owner takes.
- **Difficulty:**
  - Easy: choose
  - Medium: fill in both accounts for three transactions
  - Hard: less common entries (contra, dishonour, goods as wages)

### JO2 · Write a journal entry
- **Setup:** credit purchase of an asset, write-off, goods taken by the owner.
- **Asked:** a journal entry with a narrative.
- **Marks:** 1 per row (account and amount), 1 for the narrative.
- **Answer type:** `layout`: needed: a layout answer type (M-26); `written`
- **Common mistakes:** cash book instead of the supplier's name; no narrative.
- **Difficulty:**
  - Easy: one entry
  - Medium: two entries with narratives
  - Hard: three entries, one with a set-off or part payment

### JO3 · Opening journal
- **Setup:** assets and liabilities on the first day.
- **Asked:** the opening entry with equity worked out.
- **Marks:** 1 per row, own figure for equity.
- **Answer type:** `layout`: needed: a layout answer type (M-26)
- **Common mistakes:** equity left out; loan on the debit side.
- **Difficulty:**
  - Easy: four items
  - Medium: six items
  - Hard: items described in sentences, equity to find

## What this means for the build

1. Journal rows with debit and credit columns: needed M-26.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 2G The journal (2.2b) | JO1, JO2, JO3 |

## Names we accept or refuse

- **Capital for equity: accepted.** Pearson is inconsistent. The November 2024 Paper 1 examiner report calls "capital" old terminology in an opening journal, but the June 2026 Paper 1R mark scheme accepts Equity / Capital. We follow the mark scheme, the later of the two.
- **Old terms refused** (`OLD` in `src/features/marking/answers/labels.ts`), with a note naming the current term. The June 2025 Paper 1 report says details must not use old terminology and that "bad debts" must be irrecoverable debts. The June and November 2025 Paper 2 reports name revenue (not sales) and inventory (not stock); the November 2023 and 2024 Paper 2 reports say old labels in statements cost marks. The other pairs (debtors, creditors, net book value, net profit, fixed assets, prepayments, accruals) come from the specification's list of terms, not from a report that names them. Because no report covers some of these, a student who writes one in a layout always sees the current term, whether or not the amount is right.
- **Allowance for irrecoverable debts, allowance for doubtful debts: accepted.** The November 2023 Paper 2 and June 2024 Paper 2R mark schemes use them.
