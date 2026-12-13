# Pattern catalogue: Charts and histograms (4MB1, spec 10A)

Written 2026-12-13 from the Pearson papers, mark schemes and examiner reports in `sources/maths-b/`. Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students. Cumulative frequency graphs are excluded by the specification.

## Where Charts and histograms appear

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| 2024-11 | 2 | 8 | 14 | SD3 (a pie chart inside a longer statistics question) |
| 2025-05 | 1 | 18 | 4 | SD2 (complete the table and the histogram, then a probability) |
| 2025-05 | 1R | 22 | 6 | SD2 |
| 2025-05 | 2 | 1 | 3 | SD3 (reading an accurate pie chart) |
| 2025-11 | 2 | 6 | 10 | SD3, SD2 (pie chart, then table and histogram) |
| 2026-05 | 1 | 10 | 3 | SD1 (a histogram bar given as a square of a stated size: the scale) |
| 2026-05 | 1R | 12 | 3 | SD2 |
| 2026-11 | 1 | 26 | 7 | SD2 (complete the histogram after an estimate of the mean) |

## Patterns

### SD1 · Reading a histogram
- **Asked:** a frequency from a bar (frequency density × class width); with no scale, the scale from one known class.
- **Marks:** M1 A1.
- **Common mistakes:** reading the bar height as the frequency; using the class width in grid squares rather than units.

### SD2 · Completing the table and the histogram
- **Asked:** a missing frequency from its bar; the height of a missing bar; a probability or an estimate of the number above a value (part of a class, assuming even spread).
- **Marks:** B1 each completion; M1 A1 for the probability or estimate.
- **Answer type:** numbers (a missing bar is asked as its frequency density, since drawing isn't marked: backlog M-9).

### SD3 · Pie charts
- **Asked:** a sector angle from frequencies; a frequency from angles and one known count; angles in terms of x.
- **Marks:** M1 A1.
- **Common mistakes:** dividing 360 by the wrong total; measuring rather than calculating.

Bar charts appear only as a context for reading values and are covered within these.

## What this means for the build
- Histograms with `renderGraph` (bars as `shapes`, decimal frequency density steps) under a `renderValueTable` table.
- Pie charts with `renderFigure` (a circle, radii, sector names as point names, angle marks at the centre).

## Spec coverage

| Spec | Patterns |
|---|---|
| 10A | SD1–SD3 |
