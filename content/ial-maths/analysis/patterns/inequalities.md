# Pattern catalogue: Inequalities (YMA01 P1, spec 1E)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WMA11: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Inequalities appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Oct 2025 | P1 | Q5(c) | 2 | IN4 |
| Jan 2026 | P1 | Q3(i) | 2 | IN1 |
| Jan 2026 | P1 | Q3(ii) | 3 | IN3 |
| June 2026 | P1 | Q5(c) | 2 | IN4 |

Not found: May/June 2025 (its range of k is a discriminant question, see quadratics QD3).

## Patterns

### IN1 · Solve a linear or reciprocal inequality
- **Setup:** ax + b > cx + d, or k/x < m with x ≠ 0.
- **Asked:** the set of values of x.
- **Marks:** M1 collecting terms (multiply by x² for reciprocals), A1 the set.
- **Answer type:** `inequality` in x.
- **Common mistakes:** not reversing the sign when dividing by a negative; multiplying by x instead of x².
- **Difficulty:**
  - Easy: linear with integer coefficients
  - Medium: linear with fractions or brackets
  - Hard: a reciprocal inequality (two regions)

### IN2 · Solve a quadratic inequality
- **Setup:** px² + qx + r < 0, or a quadratic below a line.
- **Asked:** the set of values of x.
- **Marks:** M1 critical values, M1 choosing inside/outside, A1 correct set (set notation or "or" accepted).
- **Answer type:** `inequality` in x.
- **Common mistakes:** writing "x < 2 and x > 5" for an outside region.
- **Difficulty:**
  - Easy: factorises, monic
  - Medium: needs rearranging first
  - Hard: curve below a line, irrational critical values

### IN3 · Represent an inequality graphically
- **Setup:** a line and a curve plotted on a grid.
- **Asked:** shade the region satisfying a double inequality.
- **Marks:** B1 boundaries, B1 region, B1 line styles.
- **Answer type:** needed: a shaded-region input on a given graph. Until it exists the same skill is asked as IN4 (which inequalities define a region).
- **Common mistakes:** shading the wrong side; solid vs dotted boundaries.

### IN4 · Define a region with inequalities
- **Setup:** a region bounded by a curve, a line and an axis, described in words with its boundaries' equations.
- **Asked:** use inequalities to define the region.
- **Marks:** M1 one correct inequality, A1 all (strict/non-strict condoned when consistent).
- **Answer type:** one `inequality` box per boundary: `variables: ["x","y"]` for lines; a curved boundary (y ≤ 2x² − 3x + 1) needed: a nonlinear two-variable inequality.
- **Common mistakes:** the wrong side of the curve; missing the x ≥ 0 boundary.
- **Difficulty:**
  - Easy: a line and the axes
  - Medium: a curve and an axis
  - Hard: a curve, a line and an axis

## What this means for the build

1. needed: `inequality` with `variables` for a curved boundary (y ≤ quadratic): today only linear ones are accepted.
2. needed: shading a region on a given graph (IN3), the same family as M-9 drawing input.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 1E Linear and quadratic inequalities: solving and representing graphically (1.7–1.9) | IN1, IN2, IN3, IN4 |
