# Pattern catalogue: Transformations (4MB1, spec 8J, 8K)

Written 2026-12-13 from the Pearson papers, mark schemes and examiner reports in `sources/maths-b/`. Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Transformations appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| 2024-11 | 2 | 11 | 15 | TR1, TR2 (half turn, reflection, describe; with matrices) |
| 2025-05 | 2 | 12 | 14 | TR1, TR2 (describe; reflection; translation; with matrices) |
| 2025-05 | 2R | 7 | 7 | TR2 (translation, reflection, enlargement about the origin) |
| 2025-11 | 2 | 8 | 10 | TR1, TR2 (describe a half turn; translation; enlargement) |
| 2026-05 | 1 | 14 | 4 | TR3 (reflection then enlargement as one matrix) |
| 2026-05 | 2 | 7 | 9 | TR1, TR2 (reflection; enlargement; describe) |
| 2026-05 | 2R | 10 | 9 | TR1, TR2 (translation; rotation about a point; describe) |
| 2026-11 | 2 | 8 | 10 | TR1, TR2 (describe; half turn about the origin) |

Not found as a main question: 2024-11 P1, 2025-05 P1, 2025-05 P1R, 2025-11 P1, 2026-05 P1R, 2026-11 P1 (symmetry-only items are in angles-and-polygons). Matrix forms are in matrix-transformations.

## Patterns

### TR1 · Describe fully a single transformation
- **Setup:** two triangles on a grid.
- **Asked:** the single transformation that maps one onto the other.
- **Marks:** B1 the type (B0 if more than one type is named), then B1 for each detail: mirror line; angle, direction and centre; vector; scale factor and centre.
- **Answer type:** text (type), equation (mirror line), number, text (direction), tuple (centre), matrix (column vector).
- **Common mistakes:** "turn" or "move" for the type; a vector instead of a centre; a missing direction; the line y = x confused with x = 0 or y = 0.
- A half turn can also be described as an enlargement with scale factor −1; our fixed boxes can't take both, so half turns are left out of describe questions (they appear in image questions).

### TR2 · The image under a given transformation
- **Setup:** a triangle and a stated reflection, rotation, translation or enlargement.
- **Asked (in Pearson):** draw the image. **Asked (here):** the coordinates of its vertices, because a drawing can't be marked.
- **Marks:** B2 fully correct (B1 a partial image) in Pearson; here B1 per vertex.

### TR3 · Combinations
- **Setup:** A onto B by one transformation, then B onto C by another (or A onto both B and C).
- **Asked:** a vertex of C; the single transformation that maps A onto C (or B onto C).
- **Marks:** M1 the intermediate image, A1; then as TR1.

## What this means for the build
- `lib/transformations.ts`: maps x ↦ Mx + t; make, combine, invert and classify them; describe boxes (one mark each).
- `renderGraph` gained `shapes`: labelled outlines on a grid.
- Typical marks: about 4 on Paper 1; 7–15 on Paper 2 (often with matrices).

## Spec coverage

| Spec | Patterns |
|---|---|
| 8J | TR1, TR2 |
| 8K | TR3 |
