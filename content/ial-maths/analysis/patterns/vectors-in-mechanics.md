# Pattern catalogue: Vectors in mechanics (YMA01 M1, spec 6B)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WME01: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Vectors in mechanics appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | M1 | Q2 | 8 | VM2 |
| May/June 2025 | M1 | Q7 | 13 | VM2, VM3 |
| Oct 2025 | M1 | Q3 | 10 | VM1, VM3 |
| Jan 2026 | M1 | Q3 | 6 | VM1 |
| Jan 2026 | M1 | Q6 | 12 | VM2 |
| June 2026 | M1 | Q6 | 7 | VM1 |
| June 2026 | M1 | Q7 | 10 | VM2 |

Every sitting: one or two i, j vector questions, 10–20 marks.

## Patterns

### VM1 · Resultant forces and F = ma in vector form
- **Setup:** two or three forces in i, j (some with unknowns), a mass
- **Asked:** resultant, acceleration, magnitude and direction, unknowns from a direction (parallel to a vector)
- **Marks:** M1 add, A1; M1 F = ma, A1; M1 parallel condition, A1
- **Answer type:** `tuple` (i, j components) or `expression`; `number` for magnitude and angle
- **Common mistakes:** parallel condition set up as equal components
- **Difficulty:**
  - Easy: resultant and magnitude
  - Medium: acceleration then speed at a time
  - Hard: unknowns from a direction

### VM2 · Position vectors with constant velocity
- **Setup:** r = r₀ + vt for ships or particles
- **Asked:** position at t, when one is due north/northwest of another, bearing, do they collide, distance between them
- **Marks:** M1 r = r₀ + vt, A1; M1 condition, A1
- **Answer type:** `tuple`, `number`, `exact`, `choice` (collide or not)
- **Common mistakes:** bearing measured from the wrong axis; using velocity for position
- **Difficulty:**
  - Easy: position at t
  - Medium: bearing at a time
  - Hard: time when one is northwest of the other / closest distance

### VM3 · Constant acceleration vectors
- **Setup:** v = u + at with vectors
- **Asked:** acceleration, velocity at a time, when speeds are equal
- **Marks:** M1 a = (v − u)/t, A1; M1 speed equation, A1
- **Answer type:** `tuple`, `number`, `exact`
- **Common mistakes:** speed equated as components
- **Difficulty:**
  - Easy: acceleration from two velocities
  - Medium: velocity at t = 0
  - Hard: time when speeds or directions are the same

## What this means for the build

1. All types exist (`tuple` for i, j components).

## Spec coverage

| Spec point | Patterns |
|---|---|
| 6B Vectors: magnitude, direction, resultants, velocity and acceleration as vectors (2.1, 2.2) | VM1, VM2, VM3 |
