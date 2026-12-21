# Pattern catalogue: Polynomials and curve sketching (YMA01 P1, spec 1F–1G)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WMA11: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Polynomials and curve sketching appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | P1 | Q7 | 10 | PC1, PC2, PC3 |
| Oct 2025 | P1 | Q6(a) | 4 | PC4 |
| Oct 2025 | P1 | Q10(a) | 6 | PC3 |
| Jan 2026 | P1 | Q6(b)(c) | 7 | PC1, PC3 |
| June 2026 | P1 | Q6 | 7 | PC1, PC3 |
| June 2026 | P1 | Q10(a) | 3 | PC4 |

Every sitting has a cubic or reciprocal curve question worth 7–10 marks.

## Patterns

### PC1 · Find a cubic from its graph
- **Setup:** a cubic that touches the x-axis at one point, cuts it at another, and passes through a given point (or cuts the y-axis at a given value).
- **Asked:** f(x), factorised or expanded.
- **Marks:** M1 the factored form k x²(x − a) (repeated root squared), M1 using the point to find k, A1 f(x).
- **Answer type:** `expression` in x (any equivalent form unless "expanded" is asked).
- **Common mistakes:** the repeated root not squared; k left out.
- **Difficulty:**
  - Easy: touches at the origin, k = 1
  - Medium: k from a given point
  - Hard: touches at a non-zero point, negative k

### PC2 · Sketch a curve and label its intercepts
- **Setup:** y = quadratic or cubic in factorised form, or y = k/(x − a) + b.
- **Asked:** sketch, showing axis intercepts and asymptotes.
- **Marks:** B1 shape, B1 intercepts, B1 asymptotes.
- **Answer type:** the sketch needed: drawing input (M-9). The values can be asked: intercepts as `tuple` of `number`, asymptotes as `equation`.
- **Common mistakes** (2020 report): reciprocal curves in the wrong quadrants; y = 0 asymptote omitted.
- **Difficulty:**
  - Easy: intercepts of a factorised cubic
  - Medium: reciprocal with a horizontal shift
  - Hard: reciprocal with both shifts, y intercept a fraction

### PC3 · Where a line or curve meets a cubic
- **Setup:** a cubic (from PC1) and a line or a quadratic.
- **Asked:** using algebra, the x coordinates (exact) of the intersections.
- **Marks:** M1 equate and collect into a cubic = 0, M1 factor out x or the known root, M1 solve the quadratic, A1 A1 roots (exact, simplest surd).
- **Answer type:** `set` of `exact`.
- **Common mistakes:** dividing by x and losing the root x = 0; decimal answers when exact asked.
- **Difficulty:**
  - Easy: the line passes through the origin (common factor x)
  - Medium: one known root given
  - Hard: surd roots

### PC4 · Asymptotes and intercepts of a reciprocal graph
- **Setup:** y = k/(x − a) or y = k/x + b with k a constant.
- **Asked:** the equations of the asymptotes and the axis intercepts in terms of k.
- **Marks:** B1 each asymptote, B1 each intercept.
- **Answer type:** `equation` for asymptotes, `tuple` with `expression` items for intercepts in terms of k.
- **Common mistakes:** horizontal asymptote missed; x = a written as y = a.
- **Difficulty:**
  - Easy: numeric k
  - Medium: intercepts in terms of k
  - Hard: both a shift and a negative k

## What this means for the build

1. needed: sketching curves (M-9 drawing input); the values from a sketch are asked meanwhile.
2. All value answer types exist.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 1F Algebraic manipulation and factorisation of polynomials (1.10) | PC1, PC3 |
| 1G Graphs of cubics and reciprocals, asymptotes and intersections (1.11) | PC2, PC3, PC4 |
