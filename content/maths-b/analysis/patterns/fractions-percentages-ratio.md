# Pattern catalogue: Fractions, percentages and ratio (4MB1, spec 1H)

Written 2026-12-08 from the Pearson papers, mark schemes and examiner reports in `sources/maths-b/` (Nov 2024 – Nov 2026). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Fractions, percentages and ratio appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Nov 2024 | P1 | Q12 | 3 | FP3 (three linked ratios, find a fourth in simplest form) |
| Nov 2024 | P1 | Q17 | 4 | FP6 (repeated percentage decrease, find the unknown last rate) |
| Nov 2024 | P2 | Q8 (a) | 2 | FP4 (percentage decrease) |
| May 2025 | P1 | Q4 | 3 | FP1 (subtract mixed numbers, no calculator) |
| May 2025 | P1 | Q9 | 3 | FP3 (two ratios sharing a middle term, one amount given) |
| May 2025 | P1R | Q4 | 2 | FP5 (original price after a percentage reduction) |
| May 2025 | P2 | Q5 (a)–(c) | 8 | FP2 (share in a three-part ratio), FP5 (cost before a profit), FP4 (percentage profit) |
| May 2025 | P2 | Q6 (e) | 2 | FP6 (two successive percentage increases) |
| May 2025 | P2R | Q5 (d) | 4 | FP7 (ratio, a percentage and a fraction of each group, as a percentage of the whole) |
| Nov 2025 | P1 | Q3 | 2 | FP1 (multiply mixed numbers) |
| Nov 2025 | P1 | Q20 | 5 | FP7 (percentage, fraction, then a ratio of what remains) |
| Nov 2025 | P2 | Q7 (a)–(d) | 10 | FP4 (part as a percentage of a total, percentage profit), FP6 (compound interest), FP5 (price before tax) |
| May 2026 | P1 | Q8 | 3 | FP5 (price before a reduction, sale price built from payments) |
| May 2026 | P1 | Q11 | 3 | FP3 (two ratios sharing a term, one amount given) |
| May 2026 | P1R | Q2 | 2 | FP1 (add mixed numbers) |
| May 2026 | P1R | Q14 (a) | 2 | FP5 (value before an increase) |
| May 2026 | P2 | Q9 (a), (d) | 6 | FP4 (percentage increase), FP7 (fractions and a percentage of a total) |
| May 2026 | P2R | Q1 (a)–(c) | 7 | FP2 (share in a three-part ratio), FP4 (commission, percentage profit) |
| Nov 2026 | P1 | Q4 | 2 | FP4 (increase by a percentage) |
| Nov 2026 | P1 | Q15 | 4 | FP7 (ratio of profits, different tax rates, total tax as a percentage) |
| Nov 2026 | P2 | Q1 (a) | 3 | FP4 (percentage profit) |
| Nov 2026 | P2 | Q11 (a), (b) | 4 | FP2 (one share given, find the other), FP5 (cost before an 8% profit) |

Not found: none. Every sitting has 1H, usually two or three questions per paper. Nov 2026 has no mark schemes yet.

**Elsewhere, not 1H:** algebraic fractions ("write as a single fraction", 3A); direct and inverse proportion with formulae (3B); ratios of lengths on vectors and similar shapes (vectors, geometry); recurring decimals as fractions do not appear in these sittings (1F covers rational numbers).

## Patterns

### FP1 · Four operations with mixed numbers (no calculator)
- **Setup:** two mixed numbers (or a mixed number and a fraction) to add, subtract, multiply or divide.
- **Asked:** the answer "as a mixed number in its simplest form", showing all working.
- **Marks:** 2 or 3. Three-mark version: M1 both as improper fractions (or the fraction parts over a common denominator); M1 (dep) over a common denominator / correct product or reciprocal; A1 dep on both, cao. Two-mark version: M1 for the improper fractions over a common denominator (or the product), A1. The mark scheme accepts the equivalent improper fraction (e.g. \(\tfrac{43}{15}\)) as well as the mixed number.
- **Answer type:** `exact` with `simplestFraction`; method boxes: the first number as an improper fraction, and the common denominator (add/subtract) or the reciprocal (divide).
- **Common mistakes** (May 2025 P1 report): the common-denominator step not shown; whole numbers and fractions handled separately and the borrow lost in subtraction; dividing without flipping the second fraction.
- **Difficulty:**
  - Easy: add or subtract, denominators where one divides the other
  - Medium: add or subtract with coprime denominators; multiply
  - Hard: subtract with a borrow, or divide

### FP2 · Share in a ratio
- **Setup:** a total shared in a two- or three-part ratio; or one share given and another (or the total) asked.
- **Asked:** one share, the difference between two shares, or the total.
- **Marks:** 2. M1 total ÷ sum of parts (or one share ÷ its part), A1 cao.
- **Answer type:** `number` exact (method box: one part's worth).
- **Common mistakes** (May 2025 P2 report): finding a different share from the one asked; dividing by one part instead of the sum.
- **Difficulty:**
  - Easy: two-part ratio, total given
  - Medium: three-part ratio, total given; or one share given, find the total
  - Hard: the difference between two shares given, find the total or a share

### FP3 · Linked ratios
- **Setup:** two (or three) ratios sharing a term, e.g. A : B and B : C, sometimes with one amount given.
- **Asked:** a combined ratio in simplest form, or an amount for another term.
- **Marks:** 3. M1 a common value for the shared term (e.g. scaling both ratios); M1 the combined ratio; A1 cao.
- **Answer type:** two `number` boxes for the ratio in simplest form (simplest form is unique, so both must be exact), or one `number` for an amount; method box: the combined ratio's middle term or the scaled ratio.
- **Common mistakes** (Nov 2024 P1 report): not making the shared term equal; fraction approaches that multiply the wrong pair.
- **Difficulty:**
  - Easy: one ratio already has the shared term as a multiple of the other's
  - Medium: shared term needs the LCM, an amount given for an end term
  - Hard: three ratios chained (A : B, A : D, B : C) to find a ratio of two others

### FP4 · Percentage change, percentage of, percentage profit
- **Setup:** an amount and a percentage; an old and a new value; a cost and a selling price.
- **Asked:** increase/decrease by a percentage; one amount as a percentage of another; the percentage change or profit (often to 1 dp or 3 sf).
- **Marks:** 2 (M1 A1); percentage profit with costs built from parts 3–4.
- **Answer type:** `number` (exact, dp or sf as the question says); percentages may be typed with %.
- **Common mistakes** (May 2025 P2R report): dividing by the new value instead of the original; giving the new value as a percentage of the old (e.g. 126% for a 26% increase).
- **Difficulty:**
  - Easy: increase or decrease by a percentage (non-calculator friendly on Paper 1)
  - Medium: percentage change between two values
  - Hard: percentage profit where the cost or the takings are built from several parts

### FP5 · Reverse percentages
- **Setup:** a value after a percentage increase or decrease (sale, profit, tax, interest).
- **Asked:** the original value.
- **Marks:** 2 (M1 value ÷ multiplier, A1 cao); 3 when the after-value is built first (May 2026 P1 Q8).
- **Answer type:** `number` exact or to 2 dp.
- **Common mistakes** (May 2025 P1R report): finding the percentage of the given value and adding or subtracting it (no marks); multiplying by 0.84 for "before a 16% profit".
- **Difficulty:**
  - Easy: a reduction, friendly multiplier (0.8, 0.75, 1.25)
  - Medium: any percentage, increase or decrease
  - Hard: the after-value built from parts (a deposit plus payments), or before tax added

### FP6 · Repeated percentage change (compound)
- **Setup:** an amount changed by percentages year after year: compound interest, depreciation, population growth; or two different changes in turn.
- **Asked:** the final amount; or an unknown rate in the last stage.
- **Marks:** 2 for the final amount (M1 amount × multiplierⁿ, A1); 4 for the unknown rate (M1 first stage, M1 second stage, M1 the last multiplier, A1).
- **Answer type:** `number` (2 dp for money, 2 or 3 sf for a rate).
- **Common mistakes** (Nov 2024 P1 report): later stages worked from the original amount; multipliers added (0.898 for 8% then 2.2%); the last rate found as a difference of values, not a multiplier.
- **Difficulty:**
  - Easy: two years at the same rate, or two successive changes
  - Medium: n years compound interest or depreciation
  - Hard: find the unknown percentage in the last stage

### FP7 · Fractions, percentages and ratios of one total
- **Setup:** a group described by a percentage, a fraction and "the rest", then the rest split in a ratio; or two groups in a ratio each with its own percentage or fraction.
- **Asked:** one subgroup's size, or a subgroup as a percentage of the whole.
- **Marks:** 4–5. M1 for each stage (percentage of, fraction of, remainder, share), A1 cao.
- **Answer type:** `number`; method boxes for each stage.
- **Common mistakes** (May 2025 P2R report): adding the percentages of different-sized groups; the remainder taken from the wrong total.
- **Difficulty:**
  - Easy: percentage then a ratio of the rest
  - Medium: percentage, fraction, the rest split in a ratio
  - Hard: groups in a ratio with different percentages, total as a percentage

## What this means for the build

1. **No new marking support.** Mixed numbers already parse (`1 3/4`) and `simplestFraction` accepts mixed or improper, as Pearson does. Ratios in simplest form are two exact number boxes (simplest form is unique). Percentages accept a trailing %.
2. **No diagrams.**
3. **Method marks as boxes:** improper fractions and the common denominator (FP1); a scaled ratio (FP3); each stage (FP6, FP7).
4. **Typical marks:** Paper 1: FP1 2–3, FP2 2, FP3 3, FP4 2, FP5 2–3, FP6 4, FP7 4–5. Paper 2 (multi-part context questions): FP2 2, FP4 2–4, FP5 2, FP6 2–4, FP7 4.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 1H Fractions, decimals, ratio, proportion and percentage | FP1 (four operations with fractions), FP2, FP3 (ratio, at most three parts), FP4–FP6 (percentages), FP7 (interchanging fractions, percentages and ratio) |
