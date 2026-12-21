# Pattern catalogue: Sine and cosine rules (YMA01 P1, spec 1J)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WMA11: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Sine and cosine rules appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | P1 | Q6(a) | 3 | SC2 |
| Oct 2025 | P1 | Q3 | 5 | SC1, SC3 |
| Jan 2026 | P1 | Q5(a) | 3 | SC2 |
| June 2026 | P1 | Q3 | 6 | SC3, SC1, SC2 |

## Patterns

### SC1 · Cosine rule for a side or an angle
- **Setup:** a triangle with two sides and the included angle, or three sides (possibly as a ratio).
- **Asked:** the third side, or the largest angle (to 1 dp / 3 sf).
- **Marks:** M1 correct cosine rule, A1.
- **Answer type:** `number` with `accuracy` (dp or sf as asked).
- **Common mistakes:** forgetting to square root; the angle opposite the wrong side.
- **Difficulty:**
  - Easy: side from two sides and an angle
  - Medium: angle from three sides
  - Hard: largest angle from a ratio of sides

### SC2 · Sine rule (including the ambiguous case)
- **Setup:** two angles and a side, or two sides and a non-included angle.
- **Asked:** a side or an angle, or both possible angles.
- **Marks:** M1 sine rule, A1; B1 for the obtuse alternative.
- **Answer type:** `number`; `set` of `number` for the two possible angles.
- **Common mistakes:** missing 180° − θ; radians mode.
- **Difficulty:**
  - Easy: side from two angles and a side
  - Medium: an angle in radians
  - Hard: the ambiguous case

### SC3 · Area ½ab sin C
- **Setup:** two sides and the area, or two sides and the angle.
- **Asked:** the area, or sin θ / θ, then other sides from it.
- **Marks:** M1 ½ab sin C, A1; then cosine rule marks.
- **Answer type:** `number`, `exact` for sin θ.
- **Common mistakes:** taking the acute angle when told θ is the largest angle.
- **Difficulty:**
  - Easy: area from two sides and an angle
  - Medium: the angle from the area
  - Hard: a side from the area of a triangle with sides in a ratio

## What this means for the build

1. All types exist.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 1J Sine and cosine rules and the area of a triangle (3.1) | SC1, SC2, SC3 |
