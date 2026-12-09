# Pattern catalogue: Inequalities (4MB1, spec 3J–3K)

Written 2026-12-09 from the Pearson papers, mark schemes and examiner reports in `sources/maths-b/`. Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Inequalities appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| 2024-11 | 1 | 22 | 4 | I2 (draw a double inequality), I1 (brackets both sides) |
| 2024-11 | 2 | 2(c)(d) | 2 | I4 (shade region from three inequalities, integer y on a vertical line) |
| 2025-05 | 1 | 7 | 2 | I2 (draw a double inequality) |
| 2025-05 | 1 | 26 | 7 | I1, I5 (quadratic), I6 (both at once) |
| 2025-05 | 1R | 9 | 3 | I1, I2 |
| 2025-05 | 1R | 20(c) | 1 | I5 (ft a factorised quadratic, positive values only) |
| 2025-11 | 2 | 3 | 8 | I1 (two short solves, one with a negative x coefficient), I4 (shade from three inequalities) |
| 2026-05 | 1 | 1, 5 | 4 | I1, I2 |
| 2026-05 | 1R | 9, 10 | 6 | I1, I2, I4 (write three inequalities for a shaded region) |
| 2026-11 | 2 | 4 | 5 | I1, I5 |

Not found: 2025-05 P2, 2025-05 P2R, 2026-05 P2, 2026-05 P2R, 2026-11 P1 (regions there are loci, not inequalities).

## Patterns

### I1 · Solve a linear inequality
- **Setup:** a linear inequality with x terms on one or both sides, sometimes with brackets, a negative x coefficient or a fraction.
- **Asked:** solve it.
- **Marks:** M1 for isolating the x terms and the numbers (any inequality sign or = allowed for the method), A1 for the final inequality (oe, e.g. x < 5/2 or x < 2.5). A correct inequality followed by just the number on the answer line still gets A1; a wrong sign or = in the final answer is A0.
- **Answer type:** inequality (one letter). Method box: an expression for "the x terms collected" is awkward; we use an inequality working box (the collected form `ax ? b`, any multiple not checked) and a `final` rule.
- **Common mistakes:** not reversing the sign when dividing by a negative; writing = in the answer; arithmetic slips expanding brackets.
- **Difficulty:**
  - Easy: ax + b < c or x on both sides with a positive collected coefficient.
  - Medium: brackets on one or both sides; a negative coefficient so the sign reverses.
  - Hard: fractions (divide by 2, 3, 4), non-integer boundary given as a fraction.

### I2 · Number lines and integer solutions
- **Setup:** a number line, or a double inequality.
- **Asked:** on paper, draw the inequality on a number line (B2: both ends right with correct open/closed circles; B1 one end). We can't take a drawing, so we reverse it: show a number line and ask for the inequality, and ask for the integers that satisfy a double inequality.
- **Marks:** B2/B1 for the inequality (we mark each end: lower end 1, upper end 1, using two one-sided boxes on Easy, one double inequality with `all` 2 on Medium). Listing integers: B1 (all and no extras).
- **Answer type:** inequality, set of numbers.
- **Common mistakes:** open and closed circles swapped; including the end of a strict inequality in the integer list.
- **Difficulty:**
  - Easy: read a one-sided inequality from a number line; list integers in a small range.
  - Medium: read a double inequality.
  - Hard: solve a double linear inequality (e.g. −a ≤ bx + c < d) then list its integers.

### I3 · Double inequalities
Covered by I2 Hard.

### I4 · Regions on a grid
- **Setup:** two or three straight lines on a grid.
- **Asked:** on paper, shade the region given by inequalities (B1 per line drawn, B1 region), or write the inequalities that define a shaded region (B3 all three, B2 two, B1 one; equivalents accepted, strict inequalities condoned), or list integer points/coordinates in the region.
- **Marks:** we use the "write the inequalities" form with a diagram: 1 mark per inequality (`each`), strict condoned; plus "the integer y values on x = k" (B1).
- **Answer type:** inequality in x and y (new: `variables: ["x","y"]`, any rearrangement or positive multiple; `condoneStrict`), set.
- **Common mistakes:** inequalities the wrong way round (SC1 if all three are reversed — not given by us); overlooking that y must be an integer; including boundary points of strict inequalities.
- **Difficulty:**
  - Easy: x = a, y = b and one sloping line y = mx + c.
  - Medium: one vertical or horizontal line and two sloping lines.
  - Hard: three sloping lines in the form ax + by = c, plus the integer points.

### I5 · Quadratic inequalities
- **Setup:** a quadratic inequality, sometimes needing rearranging (x² + bx > c, x(x − p) ≤ q).
- **Asked:** solve it.
- **Marks:** M1 rearranging/factorising (oe), A1 both critical values, A1 the correct region(s). For "outside" answers both inequalities must be written separately (x < a or x > b), not as one chain.
- **Answer type:** inequality (one letter, unions allowed); working: an equation box for the factorised quadratic, a set for the critical values. Rule `final`.
- **Common mistakes:** giving the inside region when the outside is needed (or vice versa); dropping one half of an "or" answer; writing a > x > b for an outside region.
- **Difficulty:**
  - Easy: already in the form (x − a)(x − b) < 0 or x² + bx + c ≥ 0 with small roots.
  - Medium: needs rearranging first.
  - Hard: leading coefficient 2 or 3, a fractional root, or combined with a linear inequality (I6).

### I6 · Two inequalities together
- **Setup:** a linear and a quadratic inequality.
- **Asked:** find the values of x that satisfy both (or the integers that do).
- **Marks:** B2 for the combined answer (B1 for one part).
- **Answer type:** inequality (unions), set.
- **Difficulty:** Hard only.

## What this means for the build

1. **Two-letter inequalities** (regions): the `inequality` answer type now takes `variables` (any rearrangement or positive multiple of the same linear inequality) and `condoneStrict`.
2. **Coordinate-grid diagrams:** `renderGraph` (`src/features/content/diagrams/graph.ts`): grid, axes, lines ax + by = c, shaded region, labels. Number lines: `renderNumberLine`.
3. Drawing on a number line or shading a region can't be marked; we ask the reverse (read a number line, write the inequalities for a shaded region). Logged as a limitation, not a story.
4. Typical marks: Paper 1 parts 2–4 marks; Paper 2 questions 4–8 marks with several parts.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 3J Linear inequalities, number line and regions | I1, I2, I4, I6 |
| 3K Quadratic inequalities | I5, I6 |
