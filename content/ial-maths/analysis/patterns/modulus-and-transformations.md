# Pattern catalogue: Modulus and transformations (YMA01 P3, spec 3C–3D)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WMA13: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Modulus and transformations appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | P3 | Q10 | 9+ | MT1, MT2, MT3 |
| Oct 2025 | P3 | Q8 | 13 | MT1, MT3 |
| Jan 2026 | P3 | Q7 | 10 | MT1, MT2, MT3 |
| June 2026 | P3 | Q3(c) | 2 | MT4 |

Not found: none.

## Patterns

### MT1 · Vertex and intercepts of y = a|bx + c| + d
- **Setup:** a modulus graph sketched
- **Asked:** vertex, y intercept, solve f(x) = k
- **Marks:** B1 B1 vertex, M1 A1 each root (both branches)
- **Answer type:** `tuple`, `set` of `number`/`exact`
- **Common mistakes:** only one branch solved
- **Difficulty:**
  - Easy: |2x − 1| = 5
  - Medium: f(x) = k with a shift
  - Hard: in terms of a constant k

### MT2 · Modulus inequality or equation with a line
- **Setup:** y = f(x) modulus and a line
- **Asked:** solve |…| > line, or values of m for one intersection
- **Marks:** M1 both branches, A1 critical values, A1 region
- **Answer type:** `inequality`, `set`
- **Common mistakes:** forgetting to reject a branch's spurious root
- **Difficulty:**
  - Easy: |ax + b| = x + c
  - Medium: inequality
  - Hard: line through a fixed point meets once: range of m

### MT3 · Transformations of a modulus or quadratic graph
- **Setup:** y = f(x) with a vertex; y = af(x + b) or y = f(|x|), |f(x)|
- **Asked:** image of a point, constants a and b
- **Marks:** B1 B1
- **Answer type:** `tuple`, `number`
- **Common mistakes:** translating the wrong way
- **Difficulty:**
  - Easy: translation
  - Medium: stretch and translation
  - Hard: find a and b from an image vertex

### MT4 · Combined transformations of a point
- **Setup:** a curve with a turning point P
- **Asked:** image of P under y = 2f(3x) or f(2x) + 3
- **Marks:** B1 each coordinate
- **Answer type:** `tuple` of `exact`
- **Common mistakes:** x coordinate multiplied instead of divided
- **Difficulty:**
  - Easy: one transformation
  - Medium: two
  - Hard: with a reflection f(−x)

## What this means for the build

1. All types exist; sketches need M-9.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 3C The modulus function (1.3) | MT1, MT2 |
| 3D Combinations of transformations (1.4) | MT3, MT4 |
