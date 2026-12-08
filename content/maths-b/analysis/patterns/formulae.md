# Pattern catalogue: Formulae and changing the subject (4MB1, spec 3B)

Written 2026-12-08 from the Pearson papers, mark schemes and examiner reports in `sources/maths-b/`. Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Formulae and changing the subject appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Nov 2024 | P1 | Q18 | 4 | FC3 (subject inside a square root and on both sides of a fraction) |
| May 2025 | P1 | Q6 | 2 | FC2 (one letter times the subject, minus a term with a square) |
| May 2025 | P1R | Q3 | 2 | FC2 (the subject inside a bracket) |
| Nov 2025 | P1 | Q2 | 2 | FC2 (the subject in a fraction's numerator with another term) |
| Nov 2025 | P1 | Q7 | 2 | FC1 (a fraction with negative values substituted, integer answer) |
| May 2026 | P1 | Q15 | 4 | FC4 (fractions with the subject in two denominators; a quadratic in the subject; answer in the form \(a + \sqrt{y + b}\)) |
| May 2026 | P1R | Q5 | 2 | FC1 (a fraction with a square in the denominator, fraction answer) |
| May 2026 | P2 | Q1(a) | 1 | FC5 (write a formula for a total cost from a context) |

Not found: Nov 2024 P2, May 2025 P2 and P2R, Nov 2025 P2, May 2026 P1R/P2R beyond the above, Nov 2026 P1 and P2. Substitution into given formulae (kinematics, mensuration) appears inside other topics on Paper 2; FC6 is written for Paper 2 from the specification ("construction, interpretation and use of formulae").

## Patterns

### FC1 · Substitute values into an algebraic expression
- **Setup:** a fraction whose numerator and denominator are short expressions in two letters, with a negative value for at least one letter.
- **Asked:** find the value.
- **Marks:** 2. M1 for a correct substitution (or the correct value of the numerator), A1 cao (fraction or decimal oe when it isn't whole).
- **Answer type:** `exact` (fractions in simplest form, or a decimal equal to it); the M1 box is the numerator's value (`number`).
- **Common mistakes:** squaring a negative to a negative (\(-5^2 = -25\)); losing a minus in \(a - b\) when \(b\) is negative.
- **Difficulty:**
  - Easy: linear numerator, number denominator, whole answer
  - Medium: a square of a negative in the numerator, whole answer
  - Hard: squares in the denominator, answer a fraction to simplify

### FC2 · Change the subject (two steps)
- **Setup:** a formula with the new subject appearing once, multiplied by a number, inside a bracket or in a fraction's numerator.
- **Asked:** make \(d\) the subject.
- **Marks:** 2. M1 for a correct first step (isolate the term, multiply out, or clear the fraction), A1 oe (any correct equivalent, including all signs reversed).
- **Answer type:** `expression` in the other letters with `subject` set, so "d = …" is accepted; the M1 box is the term containing the subject on its own (e.g. "\(5d =\) …").
- **Common mistakes** (May 2025 P1, P1R reports): \(5d = g - 4e^2\) (sign); dividing only one term (\((t - 24)/6\) written as \(t - 4\)); an expression without "\(d =\)".
- **Difficulty:**
  - Easy: \(y = ax + b\) with \(b\) a term in another letter
  - Medium: the subject in a bracket or in a fraction's numerator
  - Hard: a negative coefficient of the subject, or the subject's term subtracted from another letter

### FC3 · Change the subject when it appears twice (or under a root)
- **Setup:** a fraction with the subject in the numerator and the denominator, sometimes all under a square root.
- **Asked:** make \(t\) the subject.
- **Marks:** 3 or 4. M1 remove the root (square both sides), M1 multiply by the denominator and expand to a correct equation, M1 gather the subject's terms on one side, A1 oe (must see "\(t =\)", do not isw).
- **Answer type:** `equation` boxes for the squared and the fraction-free equations (any rearrangement); an `expression` box for the side without \(t\) after gathering; final `expression` with `subject`.
- **Common mistakes** (Nov 2024 report): errors expanding the brackets; sign errors when gathering terms.
- **Difficulty:** Medium: no root (3 marks). Hard: under a square root (4 marks).

### FC4 · Change the subject when it ends up in a quadratic
- **Setup:** fractions with the subject in two denominators that combine to a quadratic in the subject; the subject is positive.
- **Asked:** make \(x\) the subject, answer in the form \(a + \sqrt{y + b}\).
- **Marks:** 4. M1 start clearing fractions, M1 a correct three-term equation, M1 complete the square (or the formula), A1 (the positive root only).
- **Answer type:** `equation` box for the fraction-free equation (M2); `tuple` for the completed square \((x + p)^2 + q\) (M1); final `expression` with `subject`.
- **Common mistakes:** the ± kept; a sign error in the completed square.
- **Difficulty:** Hard only.

### FC5 · Write a formula from a context
- **Setup:** prices or quantities given as letters and numbers.
- **Asked:** write a formula for the total, then use it.
- **Marks:** B1 for the formula (oe; "\(T =\)" needed); the follow-on parts M1 A1.
- **Answer type:** `expression` with `subject`.
- **Difficulty:** Easy: one rate and a fixed charge. Medium: two items. Hard: a unit change (cents and dollars, minutes and hours).

### FC6 · Use a given formula (Paper 2, from the specification)
- **Setup:** a science or mensuration formula with decimal values.
- **Asked:** find the subject (substitute), or a letter that isn't the subject (substitute then solve), or rearrange and then evaluate.
- **Marks:** M1 A1 for a substitution; M1 M1 A1 when it needs rearranging; answers to 3 s.f.
- **Answer type:** `number` (3 s.f.), `expression` with `subject`.

## What this means for the build

1. Change-of-subject answers are expressions in the other letters. A student will often type "\(d = …\)": `ExpressionSpec.subject` (added for this topic) accepts "\(d = …\)" and "\(… = d\)".
2. Method marks for "a correct equation without fractions" use the `equation` type, which accepts any rearrangement or multiple, but not the original fractional equation.
3. Typical marks: Paper 1 2–4 per question; Paper 2 3–5 with a context.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 3B Formulae: substitution and changing the subject | FC1, FC2, FC3, FC4, FC5, FC6 |
