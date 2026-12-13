# Pattern catalogue: Bearings (4MB1, spec 9D)

Written 2026-12-13 from the Pearson papers, mark schemes and examiner reports in `sources/maths-b/`. Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Bearings appear

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| 2024-11 | 1 | 4 | 2 | BR1 |
| 2025-05 | 1 | 24 | 6 | BR2 (two bearings from a lighthouse, cosine rule) |
| 2025-05 | 1R | 2 | 2 | BR1 |
| 2025-11 | 1 | 6 | 2 | BR1 |
| 2026-05 | 1 | 25 | 6 | BR3 (a bearing to the nearest degree, with elevation) |
| 2026-11 | 1 | 28 | 6 | BR3 (a two-leg journey) |

## Patterns

### BR1 · Back bearings
- **Asked:** the bearing of Q from P given the bearing of P from Q.
- **Marks:** M1 ±180, A1 (three figures).
- **Common mistakes:** 360 − bearing; adding 180 to a bearing over 180.

### BR2 · Two bearings from one point
- **Setup:** two objects on bearings and distances from one point.
- **Asked:** the angle between them, then the distance between them by the cosine rule.
- **Marks:** B1 the angle, M1 A1.

### BR3 · Journeys and the bearing back
- **Setup:** two legs on given bearings.
- **Asked:** the angle at the turn (co-interior angles with north lines), the distance, a bearing to the nearest degree.
- **Marks:** M1 A1 angle, M1 A1 distance, M1 M1 A1 bearing.
- **Common mistakes:** the turning angle from the wrong north line; giving the angle in the triangle instead of the bearing.

### BR4 · East and north components
- **Setup:** a leg as d sin θ east and d cos θ north (or a point given east/north of another).
- **Asked:** components, a distance by Pythagoras, a bearing via tan⁻¹ placed in the right quarter.
- **Marks:** M1 A1 each.

## What this means for the build
- Bearings answered as numbers (to the nearest degree); three-figure text in explanations.
- North lines drawn with `renderFigure` segments labelled N.

## Spec coverage

| Spec | Patterns |
|---|---|
| 9D | BR1–BR4 |
