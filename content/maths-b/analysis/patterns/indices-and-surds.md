# Pattern catalogue: Indices and surds (4MB1, spec 1C–1E)

Written 2026-12-08 from the Pearson papers, mark schemes and examiner reports in `sources/maths-b/` (Nov 2024 – Nov 2026). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Indices and surds appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May 2025 | P1 | Q11 | 3 | IS3 (hard: difference of two surds as \(\sqrt{m}\)) |
| May 2025 | P1R | Q17 | 4 | IS6 (hard: answer in the form \(a + \sqrt{b}\)) |
| Nov 2025 | P1 | Q15 | 3 | IS6 (answer in the form \(a + b\sqrt{2}\)) |
| May 2026 | P1 | Q20 (a) | 2 | IS3 (difference of two surds as \(\sqrt{a}\)) |
| May 2026 | P1 | Q20 (b) | 3 | IS6 (surd over surd, conjugate) |
| May 2026 | P1R | Q13 | 3 | IS7 (triangle with a surd height and area, find the base) |
| Nov 2026 | P1 | Q12 | 3 | IS3 (difference of two surds as \(\sqrt{a}\); no mark scheme yet) |

Not found: Nov 2024 P1, Nov 2024 P2, May 2025 P2, May 2025 P2R, Nov 2025 P2, May 2026 P2, May 2026 P2R, Nov 2026 P2. The sample assessments have none either.

**Index laws with letters belong to 3A** (algebraic manipulation): zero power of a letter, \((2x^2y^3)^3\), fractional powers of \(8a^3b^9\), a bracket to a negative power (May 2025 P1 Q8, May 2025 P1R Q5, May 2026 P1 Q23, May 2026 P1R Q17, Nov 2026 P1 Q8). No sitting tests numerical index laws on their own, so IS1 and IS2 are written from spec point 1C.

**Paper 1 only, and rising.** Surds are a "without a calculator, show all your working" question in every Paper 1 since May 2025 (one or two per sitting, 3–5 marks), usually in the second half of the paper. Paper 2 has none; our Paper 2 patterns (IS8, IS9) come from the specification and keep the "exact answer" demand that a calculator can't do for you.

## Patterns

### IS1 · Evaluate a number to a zero, negative or fractional power
- **Setup:** a whole number or a fraction raised to a power: \(0\), a negative whole number, \(\tfrac{1}{n}\), \(\tfrac{m}{n}\) or \(-\tfrac{m}{n}\).
- **Asked:** the exact value, as a whole number or a fraction.
- **Marks:** not asked in these sittings. We use B1 for each value (Pearson's style for one-step index answers, e.g. "B1 cao" for a zero power).
- **Answer type:** `exact` with `simplestFraction` (an unworked power such as \(27^{-2/3}\) typed back is the right value but the wrong form).
- **Common mistakes** (from the 3A index questions and the general reports): a zero power given as 0; a negative power read as a negative number (\(2^{-3} = -8\)); \(\tfrac{m}{n}\) done the wrong way round (power then root mixed up with root then power is fine, but \(8^{2/3}\) given as \(\sqrt{8}^3\)); a fraction to a negative power not flipped.
- **Difficulty:**
  - Easy: zero power, \(n^{-1}\), \(n^{-2}\), \(\sqrt{}\) and cube roots as \(\tfrac12\), \(\tfrac13\) powers
  - Medium: \(a^{m/n}\) and \(a^{-m/n}\) with whole \(a\)
  - Hard: a fraction to a negative fractional power, e.g. \((\tfrac{a}{b})^{-m/n}\)

### IS2 · Find the unknown power
- **Setup:** an equation such as \(3^n = 9^2 \times 27 \div 3^4\), or with roots and reciprocals, all with a common prime base.
- **Asked:** the value of \(n\).
- **Marks:** written from the spec. 2 marks: M1 for writing every number as a power of the same prime (method box: one of them as a power of the base), A1 for \(n\).
- **Answer type:** `exact` with `simplestFraction` (hard answers can be fractions); method box `exact` too.
- **Common mistakes:** multiplying the powers instead of adding them (\(9^2 \times 27\) as \(3^{4 \times 3}\)); \(9^2\) as \(3^{2}\) (forgetting \(9 = 3^2\)); a root not written as a half power; \(\tfrac{1}{3^k}\) not written as \(3^{-k}\).
- **Difficulty:**
  - Easy: two powers multiplied, same base after one conversion
  - Medium: multiply and divide, two conversions
  - Hard: a square root or cube root, or a reciprocal, giving a fractional or negative \(n\)

### IS3 · Simplify surds, and add or subtract them
- **Setup:** square roots of whole numbers with a square factor, sometimes two of them added or subtracted, all of the same surd once simplified.
- **Asked:** easy: write \(\sqrt{N}\) as \(k\sqrt{m}\). Hard (as Pearson asks it): without a calculator, write \(\sqrt{A} - \sqrt{B}\) as \(\sqrt{a}\) and give the integer \(a\).
- **Marks** (May 2025 P1, May 2026 P1, Nov 2026 P1):
  - 3-mark version: M1 both numbers decomposed with a square factor (e.g. \(\sqrt{225 \times 3}\), \(15\sqrt{3}\)); M1 (dep) the combined surd \(k\sqrt{m}\) (or \(\sqrt{a}\) form); A1 the integer, dependent on both M marks. Calculator decimals earn nothing from the point they appear.
  - 2-mark version: M1 both simplified surds seen ("\(3\sqrt{7}\) on its own is not enough"); A1 \(a\).
- **Answer type:** final box `number` (the integer \(a\)); method boxes `exact` with `simplestSurd` (each surd as \(k\sqrt{m}\), then the combined surd).
- **Common mistakes** (examiner reports): going straight to \(15\sqrt{3}\) with a calculator and no decomposition; decomposing into a non-square factor; the combined surd \(9\sqrt{3}\) left as the answer, or \(\sqrt{243}\) given when the integer was asked; adding the numbers under the roots (\(\sqrt{A} - \sqrt{B} = \sqrt{A - B}\)).
- **Difficulty:**
  - Easy: one surd, \(\sqrt{k^2 m}\) to \(k\sqrt{m}\), \(k \le 6\)
  - Medium: two surds added or subtracted, give \(k\sqrt{m}\)
  - Hard: Pearson's \(\sqrt{A} \pm \sqrt{B} = \sqrt{a}\), radicands up to about 1200, or three surds

### IS4 · Multiply surds and expand brackets
- **Setup:** products like \(\sqrt{a} \times \sqrt{b}\), \(k\sqrt{a} \times m\sqrt{b}\), or brackets \((p + \sqrt{c})(q - \sqrt{c})\) and \((p + q\sqrt{c})^2\).
- **Asked:** the simplified value, or the form \(a + b\sqrt{c}\).
- **Marks:** written from spec 1D (its examples are this kind). B1 for a single product; M1 A1 for expanding brackets (M1 for all four terms, at most one error, as in the IS6 "expand" mark).
- **Answer type:** `exact` with the surd form (`form: "a+b√c"`, new) or `simplestSurd`; method box `exact`.
- **Common mistakes:** \(\sqrt{c} \times \sqrt{c} = c^2\) or \(2\sqrt{c}\); \((p + \sqrt{c})^2 = p^2 + c\) (middle term lost); sign of \(\sqrt{c} \times -\sqrt{c}\).
- **Difficulty:**
  - Easy: \(\sqrt{a} \times \sqrt{b}\) simplified, or \(k\sqrt{a} \times m\sqrt{a}\)
  - Medium: \((p + \sqrt{c})(q - \sqrt{c})\)
  - Hard: \((p + q\sqrt{c})^2\) or \((p\sqrt{c} - q)(r\sqrt{c} + s)\)

### IS5 · Rationalise a single surd denominator
- **Setup:** \(\dfrac{k}{\sqrt{n}}\) or \(\dfrac{k}{m\sqrt{n}}\) (spec 1E's own example), or \(\dfrac{p + \sqrt{n}}{\sqrt{n}}\).
- **Asked:** rationalise the denominator, simplified.
- **Marks:** written from spec 1E. 2 marks: M1 for multiplying top and bottom by \(\sqrt{n}\), A1 simplified.
- **Answer type:** `exact` with `rationalised` and `simplestSurd`; method box: the new denominator (`number`).
- **Common mistakes:** multiplying only the denominator; \(\sqrt{n} \times \sqrt{n} = n^2\); not cancelling the whole-number part (\(\tfrac{6\sqrt{3}}{3}\) left).
- **Difficulty:**
  - Easy: \(\dfrac{k}{\sqrt{n}}\) where \(n\) divides \(k\)
  - Medium: \(\dfrac{k}{m\sqrt{n}}\), or a radicand to simplify first
  - Hard: \(\dfrac{p + \sqrt{n}}{\sqrt{n}}\) in the form \(a + b\sqrt{n}\) with fractions, or \(\dfrac{k}{\sqrt{n}} + \sqrt{m}\) as one surd

### IS6 · Rationalise a two-term denominator, answer in a given form
- **Setup:** \(\dfrac{p + q\sqrt{c}}{r - \sqrt{c}}\), \(\dfrac{p + \sqrt{c}}{r\sqrt{c} - 1}\) or \(\dfrac{\sqrt{c} - \sqrt{d}}{\sqrt{c} + \sqrt{d}}\), chosen so the answer has whole numbers.
- **Asked:** without a calculator, write it in the form \(a + b\sqrt{c}\) (or, hard, \(a + \sqrt{b}\)), \(a\), \(b\) integers.
- **Marks** (Nov 2025 P1, May 2026 P1, May 2025 P1R):
  - M1 for multiplying top and bottom by the conjugate of the denominator.
  - M1 (dep) for expanding the numerator and the denominator, at most one error.
  - A1 cao for the answer in the form, dependent on both M marks.
  - \(a + \sqrt{b}\) version: a fourth mark, B1, for turning \(q\sqrt{c}\) into \(\sqrt{q^2c}\) (needs the correct \(a + q\sqrt{c}\) first). No marks for an answer with no working.
- **Answer type:** final `exact` with the surd form (`form: "a+b√c"` or `"a+√b"`, new). Method boxes: the denominator after multiplying by the conjugate (`number`), the expanded numerator (`exact`).
- **Common mistakes** (examiner reports): stopping at \(13 + 5\sqrt{7}\) when the form was \(a + \sqrt{b}\) ("only the stronger responses took account of the required form"); a sign error in the conjugate or in \(-\sqrt{c} \times \sqrt{c}\); denominator \(r^2 - c\) worked as \(r^2 + c\); not dividing every numerator term by the denominator.
- **Difficulty:**
  - Easy: \(\dfrac{k}{r - \sqrt{c}}\) with \(r^2 - c = 1\) or a factor of \(k\)
  - Medium: \(\dfrac{p + q\sqrt{c}}{r - \sqrt{c}}\) in the form \(a + b\sqrt{c}\)
  - Hard: the same in the form \(a + \sqrt{b}\), or a surd over surd \(\dfrac{\sqrt{c} - \sqrt{d}}{\sqrt{c} + \sqrt{d}}\)

### IS7 · Surds in a shape: find a length
- **Setup:** a triangle or rectangle with one length and the area given as surd expressions, e.g. height \(p - q\sqrt{c}\) and area \(r + \sqrt{c}\).
- **Asked:** without a calculator, the missing length in the form \(a + b\sqrt{c}\).
- **Marks** (May 2026 P1R): M1 a correct expression for the length (area formula rearranged); M1 rationalising it (a correct conjugate product with at least 2 of 4 numerator terms right); A1 the length in the form. 3 marks.
- **Answer type:** final `exact` with `form: "a+b√c"`; method boxes: the length as a fraction (`exact`), the denominator after rationalising (`number`).
- **Common mistakes:** the half in the triangle area formula dropped or applied twice; then the IS6 errors.
- **Difficulty:**
  - Easy: rectangle, the length divides out to a whole-number times a surd
  - Medium: rectangle area and one side, conjugate needed
  - Hard: triangle (the half), conjugate needed

### IS8 · Exact lengths (Paper 2, from the specification)
- **Setup:** a right-angled triangle or rectangle with whole-number sides; Pythagoras gives a surd.
- **Asked:** the exact length (simplified surd), the exact perimeter (form \(a + b\sqrt{c}\)); hard ends with a ratio of two lengths with a rational denominator (1E).
- **Marks:** M1 for Pythagoras set up (method box: the length squared, `number`), A1 the simplified surd. Perimeter B1. The ratio: M1 for it in any correct form, A1 rationalised.
- **Answer type:** `exact` with `simplestSurd` (a decimal from the calculator is "not exact").
- **Common mistakes:** a rounded decimal; \(\sqrt{a^2 + b^2} = a + b\); not simplifying \(\sqrt{72}\).
- **Difficulty:**
  - Easy: diagonal of a square or rectangle
  - Medium: a shorter side (subtract the squares), then the perimeter in the form \(a + b\sqrt{c}\)
  - Hard: two triangles chained (a quadrilateral), then the perimeter and a ratio to rationalise

### IS9 · Index equations (Paper 2, from the specification)
- **Setup:** \(2^{x+1} = 8^{x-2}\) style equations, or \(4^x \times 8 = 2^k\): both sides written with the same prime base.
- **Asked:** the value of \(x\).
- **Marks:** M1 both sides as powers of the same base (method box: the left side's power as an expression in \(x\)), A1 \(x\).
- **Answer type:** `exact` with `simplestFraction`; method box `expression`.
- **Common mistakes:** \(8^{x-2} = 2^{3x - 2}\) (bracket lost); powers multiplied instead of added; trial and improvement with the calculator giving a rounded answer.
- **Difficulty:**
  - Easy: one side already a power of the base, whole-number answer
  - Medium: both sides converted
  - Hard: a product or root on one side, fractional answer

## What this means for the build

1. **Surd forms (new, M-7).** Pearson asks for "the form \(a + b\sqrt{c}\)" or "\(a + \sqrt{b}\)" with integers. The `exact` type checks the value and "no surd in the denominator", but \(\tfrac{26 + 10\sqrt{7}}{2}\) would pass. Add `form: "a+b√c" | "a+√b"` to `ExactSpec`: a sum of at most one whole number and surd terms (no fractions); in `"a+b√c"` each surd simplified, in `"a+√b"` each surd with no coefficient. Wrong form gives the existing "form" feedback.
2. **No diagrams needed.** IS7 shapes are described in words (Pearson's diagram only labels the lengths).
3. **"Show your working" is method boxes:** each decomposition, the conjugate denominator, the expanded numerator. Final rule with `method`.
4. **Typical marks:** Paper 1: IS1 1–2, IS2 2, IS3 1–3, IS4 1–2, IS5 2, IS6 3–4, IS7 3. Paper 2: IS8 2–4, IS9 2–3.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 1C Indices, powers and roots | IS1, IS2, IS9 (written from the spec; 3A covers index laws with letters) |
| 1D Simple manipulation of surds | IS3, IS4, IS7, IS8 |
| 1E Rationalising the denominator | IS5, IS6, IS7, IS8 (hard ratio) |
