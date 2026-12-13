# Pattern catalogue: Rates of change and connected rates (4PM1, spec 9G)

Written 2026-12-13 from the Pearson papers, mark schemes and examiner reports in `sources/further-pure/` (Nov 2023 – Nov 2026). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Rates of change appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Nov 2023 | P1 | Q8 (b) | 3 | RC2 (small change: percentage change in y) |
| Nov 2023 | P2 | Q6 | 7 | RC1 (V = 3h³, filled at a constant rate) |
| May 2024 | P1 | Q4 | 6 | RC1 (sphere) |
| May 2024 | P2R | Q5 | 7 | RC1 (a force depending on a distance) |
| Nov 2024 | P2 | Q5 | 7 | RC1 (V = 6h³) |
| May 2025 | P1 | Q7 | 6 | RC1 (hemisphere draining) |
| May 2025 | P1R | Q11 | 8 | RC1 (cone filling, V in terms of h first) |
| Nov 2025 | P1 | Q9 | 13 | RC1 (cone: h in terms of t, surface area rate) |
| May 2026 | P1R | Q8 | 6 | RC1 (cone tank) |

Not found: Nov 2023 (P1 only small change), May 2024 P1R/P2, Nov 2024 P1, May 2025 P2/P2R, Nov 2025 P2, May 2026 P1/P2/P2R, Nov 2026 P1. **One question most sittings (6–8 marks).**

## Patterns

### RC1 · Connected rates of change (chain rule)
- **Setup:** a container or shape with V (or A, r) linked to h; one rate given (often constant dV/dt); a value of V, h or r.
- **Asked:** the rate of another quantity at that moment (exact or 3 sf); sometimes first express V in terms of h (similar triangles in a cone).
- **Marks:** M1 dV/dh, M1 chain rule dh/dt = dV/dt ÷ dV/dh, M1 find h at the given V, A1.
- **Answer type:** `number` (exact fraction or sf), `exact` with π; working box for dV/dh.
- **Common mistakes:** multiplying instead of dividing; using V where h is needed; radius of the liquid surface in a cone not scaled.
- **Difficulty:**
  - Easy: V = kh³ given, value of h given
  - Medium: value of V given (find h first), sphere
  - Hard: cone with V found from an angle, or a second rate (surface area)

### RC2 · Small changes / percentage change
- **Setup:** y = f(x); x increases by p %.
- **Asked:** the approximate percentage change in y, in terms of x.
- **Marks:** M1 δy ≈ (dy/dx)δx, M1 δx = px/100, A1 as a percentage of y.
- **Answer type:** `expression` in x.
- **Common mistakes:** δx = p instead of px/100; not dividing by y.
- **Difficulty:**
  - Easy: y = axⁿ (constant percentage)
  - Medium: polynomial
  - Hard: quotient with e

## What this means for the build

1. **Markable now:** `number`, `exact`, `expression`.
2. Figures: container sketches (cylinder, cone, hemisphere) as plain labelled figures; renderFigure handles flat shapes only. Needed: **C-5** 3D outlines (cone, cylinder, hemisphere, pyramid, prism) shared with triangles-and-3d.
3. **Typical marks:** 6–13.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 9G Rates of change and connected rates of change | RC1, RC2 |
