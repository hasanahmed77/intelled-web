# Pattern catalogue: Moments and centre of gravity (4PH1, spec 1I)

Written 2026-12-15 from the Pearson papers and mark schemes in `sources/physics/` (Jan 2023 – Jun 2026; examiner reports only for May 2023). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Moments and centre of gravity appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Jan 2023 | P2 | Q5 | 13 | MT1 (formula), MT2 (plank on two supports), MT4 (block moved: force changes), MT5 (weight arrow at centre of gravity, why stationary, not a third-law pair) |
| May 2023 | P2 | Q1 (b) | 5 | MT1 (moment of a pencil's weight), MT2 (balancing force, show-that) |
| Nov 2023 | P2 | Q2 | 9 | MT1 (force from a moment), MT3 (which distance is perpendicular), MT4 (forces on a leg as a bag moves) |
| May 2024 | P2 | Q2 | 10 | MT1 (moment with unit), MT3 (how to increase a moment), work done over a quarter circle |
| Nov 2024 | P2 | Q6 (a) | 4 | MT1 (two forces on a tap, total moment in N cm) |
| May 2025 | P2 | Q4 | 9 | MT1 (show-that moment), MT2 (principle of moments, force F), MT3 (make a gate easier to open) |
| Jun 2026 | P2 | Q2 | 9 | MT1 (moment and unit), MT2 (direction of a balancing moment), MT4 (support forces as a person walks along a beam) |
| Jun 2026 | P2R | Q7 | 6 | MT2 (bar on two pivots: force at each pivot) |

Not found: every Paper 1 and 1R; Jan 2023 P2R; May 2023 P2R; May 2024 P2R; Nov 2025 P2; May 2025 P2R. **Almost every Paper 2 has a moments question (5–13 marks).**

## Patterns

### MT1 · Moment = force × perpendicular distance
- **Setup:** a force on a spanner, tap, gate, pencil or bar at a distance from a pivot (cm or m).
- **Asked:** state the formula; calculate a moment (choosing units, N m or N cm) and give the unit; add two moments; show that a moment is about a value.
- **Marks:** formula B1; substitution M1, evaluation A1; unit B1 (N m or N cm, matching the numbers); −1 POT.
- **Answer type:** `number` with a required unit (M-17); formula recall (M-16).
- **Common mistakes:** using a slanted distance; mixing cm and m; unit "N/m".
- **Difficulty:** Easy one force, Medium unit choice or cm→m, Hard two forces combined.

### MT2 · Principle of moments
- **Setup:** a beam, plank, bar or mechanism in equilibrium with forces either side of a pivot, or on two supports (take moments about one).
- **Asked:** state the principle; find an unknown force or distance; force at each support (the second by subtraction from the total weight); direction (clockwise/anticlockwise) of a moment.
- **Marks:** principle B1 (sum of clockwise = sum of anticlockwise about a point, in equilibrium); moments of known forces M1, equation M1, A1; second support by up = down B1; ecf.
- **Answer type:** `number`; `text` (clockwise/anticlockwise); `written` (principle).
- **Common mistakes:** taking moments about the wrong point; forgetting the beam's own weight at its centre.
- **Difficulty:** Easy one unknown force, Medium two supports, Hard beam weight plus a load, both support forces.

### MT3 · Perpendicular distance and increasing a moment
- **Setup:** a diagram with several marked distances; a spanner or gate handle.
- **Asked:** which distance is used (multiple choice); two changes that increase (or decrease) a moment.
- **Marks:** B1 each (larger force, force further from the pivot / longer handle; weaker spring).
- **Answer type:** multiple choice needed (M-13); `written` (short points).
- **Difficulty:** Easy.

### MT4 · How support forces change as a load moves
- **Setup:** a plank or beam on two supports with a block or person moving along it.
- **Asked:** explain or describe how each support force changes.
- **Marks:** the force at the nearer support increases, the further one decreases, by the same amount (total = weight), because the moment about the other support changes.
- **Answer type:** `written`.
- **Common mistakes:** both forces increase; no reference to moments.
- **Difficulty:** Medium 3 marks, Hard 4 marks with two stages.

### MT5 · Centre of gravity and equilibrium
- **Setup:** a hanging or supported block, a uniform bar.
- **Asked:** draw the weight arrow from the centre of gravity; explain why it stays still (forces balance, no resultant); explain why two balanced forces are not a third-law pair.
- **Marks:** vertical downward arrow B1 from the centre of gravity B1; equilibrium points.
- **Answer type:** arrow needed: drawing (M-9); `written`.
- **Difficulty:** Medium.

## What this means for the build

1. **Markable now:** `number`, `text`, `written`.
2. Needed: **M-17** required units (N m, N cm); **M-16** formula recall.
3. Needed: **C-6** physics diagrams: beams, pivots, supports and force arrows with distances.
4. Needed: **M-13** (which distance), **M-9** (weight arrow).
5. **Typical marks:** 4–13, Paper 2.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 1I Moments, centre of gravity and beams (1.30P–1.33P) | MT1, MT2, MT3, MT4, MT5 |

## Templates (2026-12-22)

`content/physics/templates/p2/moments/` (shared logic in `content/physics/lib/moments.ts`): MT1–MT5. Physics-only content (1.30P–1.33P), so Paper 2 only. Distances are given in words.

**Skipped:** diagrams with several marked distances (C-6) and drawing the weight arrow (MT5: M-9).
