# Pattern catalogue: Standard form (4MB1, spec 1K)

Written 2026-12-08 from the Pearson papers, mark schemes and examiner reports in `sources/maths-b/` (Nov 2024 – Nov 2026). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Standard form appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Nov 2024 | P1 | Q11 | 2 | SF2 (divide two numbers with powers of ten over 100; the answer has a negative power) |
| May 2025 | P1R | Q19 (a) | 2 | SF2 (multiply; the mantissas' product is over 10, so the power goes up by one) |
| May 2025 | P1R | Q19 (b) | 3 | SF4 (\(c = a \times 10^{kn}\); a fractional negative power of \(c\) in standard form, in terms of \(n\)) |
| May 2025 | P2 | Q3 | 6 | SF1 (ordinary → standard form, small negative power → ordinary), SF2 (multiply), SF3 (add, powers one apart) |
| Nov 2025 | P2 | Q1 | 6 | SF1 (standard form → ordinary, small decimal → standard form), SF2 (multiply), SF3 (subtract, powers one apart) |
| May 2026 | P1 | Q12 | 4 | SF2 (multiply and divide a number with a large negative power and one with a large positive power) |
| May 2026 | P1R | Q15 | 4 | SF2 (multiply), SF3 (add, powers one apart) |
| Nov 2026 | P1 | Q3 | 1 | SF1 (small decimal → standard form) |

Not found: Nov 2024 P2, May 2025 P1, May 2025 P2R, Nov 2025 P1, May 2026 P2, May 2026 P2R, Nov 2026 P2. Nov 2026 has no mark schemes yet.

**Why the powers are huge:** calculators are allowed on both papers, so Pearson uses powers of ten above 99 (or below −99), which a calculator can't display. Students must use the index laws by hand. Our SF2–SF4 questions do the same.

**Problems in context:** the specification asks for problems "involving standard form" in everyday settings. No sitting in our set has one on its own; SF5 below is written from the specification for Paper 2.

## Patterns

### SF1 · Convert between ordinary numbers and standard form
- **Setup:** a large whole number, a small decimal, or a number in standard form (sometimes one not quite in standard form, e.g. \(34 \times 10^5\)).
- **Asked:** write it in standard form, or as an ordinary number.
- **Marks:** B1 each, cao.
- **Answer type:** `number` with `standardForm: true` for "in standard form"; `number` with `form: "plain"` for an ordinary number.
- **Common mistakes** (May 2025 P2 report: generally well done): the wrong sign of the power for a small decimal; the power off by one (counting digits, not places moved); a mantissa of 10 or more (\(34.7 \times 10^6\)); dropping a zero writing the ordinary number.
- **Difficulty:**
  - Easy: a large whole number to standard form, and a positive power back to ordinary
  - Medium: a small decimal (negative power), both ways
  - Hard: a number given as \(a \times 10^n\) with \(a\) not between 1 and 10 (\(0.42 \times 10^{-3}\), \(560 \times 10^4\)) to put into standard form

### SF2 · Multiply or divide in standard form (index laws)
- **Setup:** two numbers \(a \times 10^m\) and \(b \times 10^n\), powers too large for a calculator (above 99 or below −99), sometimes named \(x\) and \(y\).
- **Asked:** the product or quotient, in standard form.
- **Marks:** 2. M1 for a correct value in any form (\(27 \times 10^{204}\), \(0.8 \times 10^{169}\), \(0.0005\)) or \(k \times 10^{\text{right power}}\) with \(1 \le k < 10\); A1 cao.
- **Answer type:** a working box (`number`, any form) for M1, then `number` with `standardForm: true`.
- **Common mistakes** (Nov 2024 P1, May 2025 P1R, May 2025 P2 reports): leaving the answer as \(10.8 \times 10^{241}\) or \(27 \times 10^{204}\) (mantissa not adjusted); multiplying when asked to divide; adding powers when dividing; with a negative power, getting the sign of the new power wrong.
- **Difficulty:**
  - Easy: a product whose mantissas multiply to less than 10
  - Medium: a product over 10 (power up by one) or a quotient under 1 (power down by one)
  - Hard: one negative and one positive power, a quotient whose power changes sign, or \(y \div x\) with \(x\) and \(y\) given

### SF3 · Add or subtract in standard form
- **Setup:** two numbers with powers one (or two) apart, again too large for a calculator.
- **Asked:** the sum or difference, in standard form.
- **Marks:** 2. M1 for writing both with the same power and a correct value in any form (\(43 \times 10^{99}\), \(56 \times 10^{120}\)) or \(k \times 10^{\text{right power}}\); A1 cao.
- **Answer type:** working box (`number`, any form) then `number` with `standardForm: true`.
- **Common mistakes** (May 2025 P2 report): adding the mantissas without matching the powers (\(5.4 + 2 = 7.4\)); multiplying the powers or adding them; a subtraction that leaves a mantissa under 1 not adjusted.
- **Difficulty:**
  - Easy: same power (just add the mantissas)
  - Medium: powers one apart, answer stays below 10
  - Hard: powers two apart, or a sum/difference that changes the power (over 10, or under 1)

### SF4 · Standard form with an algebraic power
- **Setup:** \(c = a \times 10^{kn}\) where \(n\) is an integer.
- **Asked:** a power of \(c\) (\(c^2\), \(c^{\frac{1}{2}}\), \(c^{-1}\), \(c^{-\frac{1}{2}}\)) in standard form, in terms of \(n\).
- **Marks:** 3. M1 for a correct first step (\(\frac{1}{\sqrt{4 \times 10^{8n}}}\)), M1 for a correct value in any form (\(0.5 \times 10^{-4n}\)), A1 for standard form.
- **Answer type:** the answer as two boxes, the mantissa (`number`, exact) and the power (`expression` in \(n\)), so \(0.5 \times 10^{-4n}\) can't pass as standard form; a working box (`expression`, any form) for the method marks.
- **Common mistakes** (May 2025 P1R report): unsure with two negative powers; stopping at \(0.5 \times 10^{-4n}\) (not standard form); halving the mantissa instead of square-rooting it.
- **Difficulty:**
  - Easy: not used (P1 hard only in the papers)
  - Medium: \(c^2\) or \(\sqrt{c}\) with no adjustment (\(3 \times 10^{2n}\) squared)
  - Hard: a power that needs the mantissa adjusted (\(c^{-1}\), \(c^{-\frac{1}{2}}\), or a square over 10)

### SF5 · Problems in context with standard form (from the specification)
- **Setup:** an everyday or science context with numbers in standard form: the mass of a grain or a cell, a distance in space, a population, a country's spending.
- **Asked:** a total, a share per person, how many times bigger, or a time from distance ÷ speed; the answer in standard form, often to 3 s.f.
- **Marks:** 2–3. M1 for the right calculation, A1 for the value (awrt), with B1 for standard form where asked.
- **Answer type:** `number` with `standardForm: true` and `sf` accuracy; a working box for the method mark.
- **Common mistakes:** dividing the wrong way round; not converting units (km to m, hours to seconds); a correct value not in standard form.
- **Difficulty:**
  - Easy: one multiplication or division
  - Medium: two steps (per person, then a total)
  - Hard: a unit conversion as well, or "how many times greater"

## What this means for the build

1. **No new marking support.** The `number` type already checks standard form (`standardForm: true` gives the "not in standard form" feedback). We checked it with powers up to 10^242 and down to 10^−105: correct answers pass, \(10.8 \times 10^{241}\) is marked "not in standard form".
2. **SF4** splits the answer into a mantissa box and a power box (`expression` in \(n\)), because an `expression` can't check standard form.
3. **Method marks** need a working box that accepts a correct value in any form.
4. **Typical marks:** Paper 1: SF1 1, SF2 2, SF3 2, SF4 3. Paper 2: a 6-mark question (SF1 ×2, SF2, SF3), SF5 2–3.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 1K Standard form | SF1, SF2, SF3, SF4; SF5 (problems, from the specification) |
