# Pattern catalogue: Empirical formulae, yield and atom economy (YCH11 Unit 1, spec 1C)

Written 2026-12-22 from the Pearson papers and mark schemes in `sources/ial-chemistry/` (WCH11: Oct 2025, Jan 2026, June 2026, Oct 2026; Oct 2026 has no mark scheme yet, and the archive has no recent examiner reports, so common mistakes come from the mark schemes' notes and our own teaching experience). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Empirical formulae, yield and atom economy appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Oct 2025 | U1 | Q3, Q4(b), Q11 | 3 | EF1, EF3 |
| Oct 2025 | U1 | Q17(c)(i)(ii) | 6 | EF2, EF4 |
| Jan 2026 | U1 | Q8, Q9, Q14 | 3 | EF1, EF3 |
| Jan 2026 | U1 | Q23(b) | 2 | EF4 |
| June 2026 | U1 | Q14 | 1 | EF3 |
| June 2026 | U1 | Q20(a)(i)(ii) | 3 | EF1 |
| Oct 2026 | U1 | Q11(a)(b), Q12 | 3 | EF3, EF2, EF1 |
| Oct 2026 | U1 | Q20(c) | 3 | EF1 |
| Oct 2026 | U1 | Q21(c) | 4 | EF4 |

Not found: none; every sitting has a question on it.

## Patterns

### EF1 · Empirical and molecular formula
- **Setup:** percentages by mass or masses of each element (sometimes one found by difference), and a molar mass.
- **Asked:** the empirical formula, then the molecular formula.
- **Marks:** M1 divide by Ar, M1 ratio, A1 formula; molecular formula 1 mark (ft their empirical formula).
- **Answer type:** `chem-formula` (M-21, `match: "composition"` for empirical formulae)
- **Common mistakes:** rounding a ratio like 1.33 to 1 instead of multiplying by 3; using Mr of O₂ instead of Ar.
- **Difficulty:**
  - Easy: two elements from percentages
  - Medium: three elements, one by difference
  - Hard: a ratio needing × 2 or × 3, then the molecular formula from Mr

### EF2 · Percentage yield and excess reactant
- **Setup:** two reactant masses (or a reactant mass) and an actual product mass.
- **Asked:** which reactant is in excess, the theoretical yield and the percentage yield; or a reactant mass for a target product mass at a given yield.
- **Marks:** M1 moles of each, M1 identify limiting, M1 theoretical mass, A1 % yield; TE throughout.
- **Answer type:** `number`; `choice` for the reactant in excess
- **Common mistakes:** using the excess reactant for the theoretical yield; forgetting water of crystallisation in the product's molar mass.
- **Difficulty:**
  - Easy: % yield from one reactant mass
  - Medium: limiting reactant from two masses, then % yield
  - Hard: mass of reactant needed for a mass of product at a stated % yield

### EF3 · Atom economy
- **Setup:** a balanced equation with the desired product named.
- **Asked:** the percentage atom economy, or which route has the lowest atom economy.
- **Marks:** 1 mark (Section A) or M1 total Mr of products, A1 %.
- **Answer type:** `number` (1 dp or 3 sf); `choice` for comparing routes
- **Common mistakes:** leaving out coefficients when adding molar masses; using only reactants that react.
- **Difficulty:**
  - Easy: one product of two
  - Medium: coefficients other than 1
  - Hard: compare four routes to the same product

### EF4 · Formulae by experiment: water of crystallisation and reacting amounts
- **Setup:** masses before and after heating a hydrated salt, or a reacting mass with iodine/bromine to count double bonds.
- **Asked:** x in a hydrated formula (an integer), or the number of double bonds / the iodine number.
- **Marks:** M1 mass of water, M1 moles of each, A1 x as an integer.
- **Answer type:** `number` (integer)
- **Common mistakes:** dividing masses instead of moles; using the hydrated mass as the anhydrous one.
- **Difficulty:**
  - Easy: x from masses of salt and water
  - Medium: x from masses before and after heating
  - Hard: iodine number of a compound with several C=C bonds

## What this means for the build

1. Formulae as `chem-formula` (M-21): `match: "composition"` for empirical and molecular formulae.
2. Typical marks: 6–10 per paper.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 1C Empirical and molecular formulae, percentage yield and atom economy, formulae by experiment (1.6, 1.9-1.11) | EF1, EF2, EF3, EF4 |
