# Pattern catalogue: Similarity and congruence (4MB1, spec 6G–6J)

Written 2026-12-09 from the Pearson papers, mark schemes and examiner reports in `sources/maths-b/`. Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Similarity and congruence appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| 2024-11 | 1 | 26(b) | part of 9 | SC2 (volume of a similar pyramid from base areas) |
| 2025-05 | 1R | 12 | 3 | SC2 (surface areas → volume) |
| 2025-11 | 1 | 14 | 3 | SC3 (prove two triangles in a square congruent) |
| 2025-11 | 2 | 2(b) | part of 7 | SC2 (surface areas and the total of two volumes) |
| 2026-05 | 1 | 21 | 5 | SC2 (volumes → area factor; height with algebra) |
| 2026-05 | 1R | 16(b) | part of 4 | SC2 (a similar cylinder removed; its diameter) |
| 2026-11 | 1 | 20(b) | part of 5 | SC3 (prove two triangles congruent) |

Not found: 2024-11 P2, 2025-05 P1, 2025-05 P2, 2025-05 P2R, 2025-11 P1R/P2R (not sat), 2026-05 P2, 2026-05 P2R, 2026-11 P2. Similar triangles (SC1) also appear inside circle and vector questions.

## Patterns

### SC1 · Similar triangles
- **Setup:** two similar triangles with corresponding vertices named; a line parallel to one side of a triangle; two parallel lines with crossing transversals (an "hourglass").
- **Asked:** a missing side; the scale factor; a part of a side (subtract); the ratio of areas.
- **Marks:** M1 the scale factor (oe), A1; M1 for the whole side, M1 subtraction, A1.
- **Answer type:** number.
- **Common mistakes:** using DB instead of AB in the scale factor; dividing by the scale factor; wrong corresponding sides.
- **Difficulty:** Easy: two separate triangles. Medium: parallel line inside a triangle (find a side or a part). Hard: hourglass plus the area ratio.

### SC2 · Areas and volumes of similar shapes
- **Setup:** two similar solids with heights, surface areas or volumes given; sometimes the total of two volumes.
- **Asked:** an area or volume of the other solid; a height; one of two volumes from their total.
- **Marks:** M1 the length factor (√ of the area ratio, ∛ of the volume ratio), M1 squared/cubed, (M1 sharing the total), A1.
- **Answer type:** number (exact on Paper 1; 3 s.f. on Paper 2); working box for the length factor.
- **Common mistakes:** using the area ratio as the volume ratio; squaring instead of cubing; dividing the total in the area ratio.
- **Difficulty:** Easy: heights given. Medium: areas → volume. Hard: volumes → areas and a height; or a shared total.

### SC3 · Congruence
- **Setup:** two triangles with equal sides/angles stated or shown.
- **Asked:** a proof (Pearson: reasons for three facts, then the condition). We mark the condition (SSS, SAS, ASA, RHS) as a text box; the explanation gives the full reasoning. A full proof can't be marked automatically.
- **Answer type:** text.
- **Common mistakes:** AAA as a condition; SSA; not stating the condition.

## What this means for the build
- Free-text proofs are not marked; templates ask for the condition and use the explanation to model the proof.
- Fixed `renderFigure` side labels for figures with two shapes (labels now go outside their own shape).
- Typical marks: 2–5 on Paper 1; 3–4 on Paper 2.

## Spec coverage

| Spec | Patterns |
|---|---|
| 6G | SC2, SC1 (area ratio) |
| 6H | SC1 |
| 6I, 6J | SC3 |
