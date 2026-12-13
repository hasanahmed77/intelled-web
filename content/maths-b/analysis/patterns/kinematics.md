# Pattern catalogue: Kinematics (4MB1, spec 4N)

Written 2026-12-09 from the Pearson papers, mark schemes and examiner reports in `sources/maths-b/`. Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Kinematics appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| 2025-05 | 1 | 14 | 3 | K4 (estimate a speed from a curved distance-time graph by a tangent) |
| 2025-05 | 2R | 12 | 6 | K1, K3 (a displacement with an unknown constant; at rest; a distance between two positions) |
| 2026-05 | 2 | 6 | 6 | K2 (velocity by differentiating, v above a value: an interval of t, then the range of a) |
| 2026-05 | 2R | 4 | 5 | K1 (when the particle changes direction; the acceleration then) |
| 2026-11 | 2 | 5 | 8 | K5 (a speed-time journey in three stages: draw it, the acceleration, the total distance) |

Not found: 2024-11 P1, 2024-11 P2, 2025-05 P2, 2025-11 P1, 2025-11 P2, 2026-05 P1, 2026-05 P1R, 2026-11 P1.

## Patterns

### K1 · Displacement → velocity → acceleration
- **Setup:** s (or x) metres from O at time t seconds, a polynomial in t (usually a cubic).
- **Asked:** v and a at a given time; when the particle is at rest (or changes direction); the acceleration or displacement at that moment.
- **Marks:** M1 differentiating (v = ds/dt), M1 setting v = 0 / differentiating again, A1 each value.
- **Answer type:** expression for v; numbers.
- **Common mistakes:** substituting into s instead of v; keeping t = 0 when the domain excludes it; giving the displacement when the acceleration is asked.

### K2 · An inequality in t
- **Setup:** as K1, with a domain for t.
- **Asked:** the times when v is above (or below) a value; the range of the acceleration over those times.
- **Marks:** M1 v, M1 a 3-term quadratic, M1 solving it, A1 the t interval, M1 a = dv/dt, A1 the range.
- **Answer type:** inequality (a double inequality in t or a).
- **Common mistakes:** not reversing the inequality when dividing by a negative; the wrong end of the a range (a decreasing in t).

### K3 · A constant from a condition
- **Setup:** s = k × (a polynomial), k unknown.
- **Asked:** k from a distance between two named positions (e.g. where it is at rest and where it is at a given time), then a displacement.
- **Marks:** M1 v = 0, M1 the two positions, M1 the distance equation, A1 k, A1 the answer.
- **Answer type:** number.

### K4 · Distance-time and speed-time graphs (reading)
- **Setup:** a distance-time graph made of straight stages, or a speed-time graph.
- **Asked:** a speed (the gradient of a stage), an average speed, an acceleration (the gradient), a distance (the area under a speed-time graph); the curved case is an estimate from a tangent.
- **Marks:** M1 gradient or area method, A1.
- **Answer type:** number (units in the label).
- **Common mistakes:** area as speed × total time; forgetting the triangle halves; gradient upside down.

### K5 · A journey in stages (speed-time)
- **Setup:** words: from rest with constant acceleration to a speed, steady speed for a time, constant deceleration to rest.
- **Asked:** the acceleration; the time to stop; the total distance; sometimes a missing time from a total distance.
- **Marks:** B1/M1 for each stage, M1 the area (trapezium), A1.
- **Answer type:** number.
- **Difficulty:** Easy: read everything from a drawn graph. Medium: from words. Hard: a missing time or speed from the total distance (an equation).

## What this means for the build

1. The drawing part of K5 ("draw a speed-time graph") becomes reading from a drawn graph or working from words; drawing is not marked.
2. Graphs need axis steps (5, 10, 20 … per grid line) and axis names (t and v or s): add them to `renderGraph`.
3. K4's curved tangent estimate needs a drawn tangent; we ask for the gradient of a given straight stage instead, and leave tangents to differentiation.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 4N Linear kinematics: ds/dt = v, dv/dt = a; distance-time and speed-time graphs | K1, K2, K3, K4, K5 |
