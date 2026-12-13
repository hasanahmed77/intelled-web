# Pattern catalogue: Graphs (rational curves and graphical solutions) (4PM1, spec 4A–4B)

Written 2026-12-13 from the Pearson papers, mark schemes and examiner reports in `sources/further-pure/` (Nov 2023 – Nov 2026). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Graphs appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May 2024 | P1 | Q10 | 12 | GR1, GR2 (sketch) |
| May 2024 | P2 | Q4 | 4 | GR4 (line on a printed curve, two roots) |
| May 2024 | P2R | Q6 | 8 | GR3, GR4 |
| May 2024 | P2R | Q7 (a) | 1 | GR1 (then a normal, tangents catalogue) |
| Nov 2024 | P2 | Q4 | 10 | GR3 (log curve), GR4 |
| Nov 2024 | P2 | Q10 | 12 | GR1, GR2 |
| May 2025 | P1R | Q7 | 10 | GR3, GR4 |
| May 2025 | P2 | Q7 | 10 | GR3, GR4 |
| May 2025 | P2 | Q10 (a)–(c) | 7 | GR1, GR2 (then tangents) |
| May 2025 | P2R | Q10 | 18 | GR1 (unknown a, b from asymptote and intercept), GR2 |
| Nov 2025 | P1 | Q8 | 12 | GR3 (exponential), GR4 (read a log value; line for a root) |
| Nov 2025 | P2 | Q3 | 8 | GR1, GR2 |
| May 2026 | P1 | Q6 | 8 | GR3, GR4 |
| May 2026 | P2 | Q9 (b) | 2 | GR1 |
| May 2026 | P2R | Q7 | 5 | GR4 (printed curve) |
| May 2026 | P2R | Q10 | 12 | GR1, GR2 |
| Nov 2026 | P1 | Q6 | 9 | GR3, GR4 |

Not found: Nov 2023 P1/P2, May 2024 P1R, Nov 2024 P1, May 2025 P1, May 2026 P1R.

**Two big question types every sitting:** (1) a rational curve y = (ax + b)/(cx + d) (or x²-over-linear): asymptotes, intercepts, a sketch, often then a tangent or normal; (2) a table of values, a drawn curve (exponential, log or polynomial), then "by drawing a suitable straight line" estimate a root of a rearranged equation.

## Patterns

### GR1 · Asymptotes and intercepts of a rational curve
- **Setup:** y = (ax + b)/(cx + d), sometimes with + k or x² in the numerator; sometimes the constants unknown and given by an asymptote and an intercept.
- **Asked:** the asymptote parallel to each axis; where the curve crosses the axes; or the unknown constants.
- **Marks:** B1 each asymptote, B1 B1 the intercepts (coordinates); M1 A1 per unknown.
- **Answer type:** `equation` for each asymptote (x = −d/c, y = a/c), `tuple` points for the intercepts, `number` for constants.
- **Common mistakes:** x-asymptote sign; the horizontal asymptote missed when there's a + k; intercepts as single numbers instead of coordinates.
- **Difficulty:**
  - Easy: (ax + b)/(x + d)
  - Medium: (ax + b)/(cx + d) + k
  - Hard: unknown constants from given features; numerator x²

### GR2 · Sketch the rational curve
- **Setup:** after GR1.
- **Asked:** sketch with asymptotes and intercepts labelled.
- **Marks:** B1 shape (two branches in the right quadrants), B1 asymptotes, B1 intercepts.
- **Answer type:** needs drawing (M-9). Until then: which quadrants (regions round the asymptotes) the branches are in, as a `set` of labels, or skip.
- **Common mistakes:** branches in the wrong pair of quadrants; curve crossing an asymptote.
- **Difficulty:** as GR1.

### GR3 · Complete a table and draw the curve
- **Setup:** a table of x values for y = an exponential, log, or polynomial expression, some y given.
- **Asked:** the missing y values (1 or 2 dp); draw the curve.
- **Marks:** B2 (B1 for one or two correct) the table; B2 the curve (points plotted ±half a square, smooth).
- **Answer type:** `number` boxes per missing value (dp, exact to the stated places); the drawing needs M-9.
- **Common mistakes:** log base mistakes on the calculator; rounding.
- **Difficulty:**
  - Easy: polynomial, integer x
  - Medium: exponential or log
  - Hard: combined log + linear terms

### GR4 · A suitable straight line gives roots
- **Setup:** the curve y = f(x) (drawn or printed); another equation that rearranges to f(x) = mx + c.
- **Asked:** the line to draw, and estimates of the roots (1 dp); or read a value (e.g. log₃ 4.5) from the graph.
- **Marks:** M1 rearrange to f(x) = line, A1 the line, (M1 drawn), A1 A1 each root within a range.
- **Answer type:** `equation` for the line (y = mx + c), `number` with `range` tolerance for each root (Pearson accepts ±0.1).
- **Common mistakes:** rearranging with an algebra slip (wrong line); reading the intersection with the x-axis instead of the line.
- **Difficulty:**
  - Easy: the equation is f(x) = k (a horizontal line)
  - Medium: f(x) = mx + c after one step
  - Hard: multiply through (a cubic to a rational f), or logs to rearrange

## What this means for the build

1. **Markable now:** asymptote equations, intercept points, table values (`number` dp), the line (`equation`), roots (`number` `range`).
2. Needed: **M-9 drawing** for the sketch and the curve (about 4–5 marks per paper). Until then templates show the curve as a figure and ask for the line and roots.
3. Figures: `renderGraph` already draws sampled curves, dashed lines (asymptotes) and a shaded region, so the printed curve for GR4 can be drawn from the template's numbers.
4. **Typical marks:** 8–18 across both types, every sitting.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 4A Graphs of polynomials and rational functions with linear denominators | GR1, GR2, GR3 |
| 4B Solving equations by graphical methods | GR4 |
