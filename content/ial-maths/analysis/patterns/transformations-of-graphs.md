# Pattern catalogue: Transformations of graphs (YMA01 P1, spec 1H)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WMA11: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Transformations of graphs appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | P1 | Q9(a) | 4 | TG2 |
| Oct 2025 | P1 | Q9(b) | 4 | TG1 |
| Jan 2026 | P1 | Q6(a) | 2 | TG3 |
| June 2026 | P1 | Q9(c) | 2 | TG1 |

## Patterns

### TG1 · Image of a point under a transformation
- **Setup:** a curve y = f(x) with a marked point (a turning point, an intercept).
- **Asked:** the coordinates of the image on y = f(x + a), y = f(x) + a, y = af(x), y = f(ax).
- **Marks:** B1 each coordinate.
- **Answer type:** `tuple` of `number` (or `exact` with π).
- **Common mistakes:** shifting the wrong way for f(x + a); stretching y for f(ax).
- **Difficulty:**
  - Easy: a translation
  - Medium: a stretch
  - Hard: f(ax) with a fraction a or a negative

### TG2 · Describe a single transformation
- **Setup:** two equations, e.g. y = 1/x and y = 2/x, or y = √x and y = √(x − 3).
- **Asked:** describe fully the single transformation.
- **Marks:** B1 type, B1 direction/factor (both needed for "fully").
- **Answer type:** `gaps` (type from a word list: translation, stretch, reflection; direction or axis) plus `number` / `tuple` for the vector or factor.
- **Common mistakes:** a translation vector with the wrong sign; "enlargement" for stretch.
- **Difficulty:**
  - Easy: vertical translation
  - Medium: horizontal translation or stretch
  - Hard: stretch parallel to x with factor 1/a

### TG3 · Roots of a transformed equation
- **Setup:** the roots of f(x) = 0 known from a graph.
- **Asked:** the roots of f(x − a) = 0, f(2x) = 0, or where y = af(x) meets the axes.
- **Marks:** B1 B1.
- **Answer type:** `set` of `number`.
- **Common mistakes:** subtracting instead of adding a.
- **Difficulty:**
  - Easy: f(x − a)
  - Medium: f(ax)
  - Hard: y intercept of a translated cubic (needs f(−a))

## What this means for the build

1. All answer types exist (`tuple`, `gaps`, `set`, `number`). Sketching the transformed graph needs M-9.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 1H Transformations y = af(x), f(x) + a, f(x + a), f(ax) (1.12) | TG1, TG2, TG3 |
