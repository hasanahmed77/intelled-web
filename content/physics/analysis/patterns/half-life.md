# Pattern catalogue: Background radiation, activity and half-life (4PH1, spec 7C–7D)

Written 2026-12-15 from the Pearson papers and mark schemes in `sources/physics/` (Jan 2023 – Jun 2026; examiner reports only for May 2023). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Background radiation, activity and half-life appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Jan 2023 | P1 | Q4 | 15 | HL1 (source of background; correcting a count), HL5 (mean, plot count vs lead thickness, curve, read off for 25% less), which radiation |
| Jan 2023 | P1R | Q5 (c) | 3 | HL3 (activity after a whole number of half-lives) |
| May 2023 | P1 | Q1 | 8 | HL2 (multiple choice: unit and definition; complete sentences with apparatus; circle an anomaly; half-life from a graph; why points scatter) |
| May 2023 | P1R | Q7 | 15 | HL4 (unit; sketch decay over three half-lives; fill in values), HL5 (dependent variable; correct for background; reliability; which radiation) |
| Nov 2023 | P1 | Q7 | 12 | HL6 (carbon dating: particle X; proton/neutron change; plot, curve, age from 36%; weapons testing) |
| May 2024 | P1R | Q8 | 13 | neutrons from a symbol, HL2 (define), HL4 (crosses at each half-life; curve; time to a value), detector, HL6 (safer medical tracer) |
| Nov 2024 | P1 | Q4 | 11 | HL2 (unit; background; define half-life; read it from a graph), HL4 (test activity × time = constant) |
| May 2025 | P1 | Q9 | 8 | detector, HL6 (two precautions), HL3 (count after two half-lives; count after a percentage) |
| Nov 2025 | P1 | Q5 (c) | 5 | HL6 (contamination vs irradiation precautions), HL1 (mean count rate ignoring an anomaly) |
| Nov 2025 | P2 | Q8 (e) | 4 | HL2 (multiple choice: definition), HL3 (activity after years) |
| Jun 2026 | P1 | Q7 (c) | 6 | HL2 (define), HL3 (time to 6.25%) |

Not found: Jan 2023 P1R main, P2, P2R; May 2023 P2, P2R; Nov 2023 P2; May 2024 P1, P2, P2R; Nov 2024 P2; May 2025 P1R, P2, P2R; Jun 2026 P1R, P2, P2R. **On most Paper 1s (5–15 marks): graphs to plot and read, a definition, a half-life calculation.**

## Patterns

### HL1 · Background radiation and count rate
- **Asked:** a source of background (rocks, radon, cosmic rays, medical); describe background; how to correct a count (measure with no source, subtract); mean count rate (sf, ignoring an anomaly).
- **Marks:** B1 per idea; mean M1, A1.
- **Answer type:** `written`; `number` (sf).
- **Difficulty:** Easy–Medium.

### HL2 · Activity and half-life definitions
- **Asked:** the unit of activity (Bq); define half-life (time for half the nuclei to decay / activity to halve); random process; ionising radiation.
- **Marks:** definition 2 marks (time + half of the undecayed nuclei).
- **Answer type:** multiple choice (M-13); `text` (Bq); `written`.
- **Common mistakes:** "half the time to decay"; "time for the mass to halve".
- **Difficulty:** Easy.

### HL3 · Half-life calculations
- **Asked:** activity, count or mass after n half-lives; time for activity to fall to a fraction or percentage (e.g. 6.25% = 4 half-lives); half-life from start and end values.
- **Marks:** halving shown M1 per step, A1; time conversion.
- **Answer type:** `number`.
- **Common mistakes:** subtracting halves; dividing by the number of half-lives.
- **Difficulty:** Easy one half-life, Medium several, Hard working back from a percentage.

### HL4 · Decay graphs
- **Setup:** activity–time or atoms–time axes.
- **Asked:** read the half-life (two readings); sketch or mark points over three half-lives; draw a curve of best fit and read a time; test a proposed relationship (e.g. activity × time) with two data points.
- **Marks:** readings M1, A1; crosses B1 each; curve B1.
- **Answer type:** `number` (range); marking points needed (M-18); sketch needed (M-9); graphs to read needed (C-6).
- **Difficulty:** Medium–Hard.

### HL5 · Absorption and count-rate practicals
- **Asked:** variables; mean; plot count vs thickness and draw a curve; read off a thickness; reliability; correct for background; deduce the radiation type from the data.
- **Answer type:** `number`; `written`; plotting needed (M-18).
- **Difficulty:** Medium–Hard.

### HL6 · Uses and dangers
- **Setup:** carbon dating, medical tracers, smoke detectors, radioactive rocks.
- **Asked:** age from a dating curve; why weapons testing affects dating; which tracer is safer (half-life, gamma only, less ionising); contamination vs irradiation and precautions.
- **Marks:** B1 per idea; readings.
- **Answer type:** `written`; `number`.
- **Difficulty:** Medium.

## What this means for the build

1. **Markable now:** `number`, `text`, `written`.
2. Needed: **M-18** plotting points and curves of best fit; **M-9** sketching decay curves.
3. Needed: **M-13** multiple choice; **M-15** completing sentences with words from a box.
4. Needed: **C-6** physics diagrams: decay curves with grids to read from.
5. **Typical marks:** 4–15, mostly Paper 1.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 7C Background radiation, activity and half-life (7.10–7.13) | HL1, HL2, HL3, HL4, HL5 |
| 7D Uses and dangers of radioactivity; contamination and irradiation (7.14–7.16) | HL6 |

## Templates (2026-12-21)

Both papers: `content/physics/templates/p<n>/half-life/` (shared logic in `content/physics/lib/half-life.ts`). HL1, HL2, HL3, HL5 and HL6 are covered. HL5 gives the absorber counts as numbers and asks which radiation types are emitted (select, M-14); HL6 uses word gaps (M-15) for choosing a tracer.

**Skipped until C-6, M-18 and M-9:** reading the half-life from a decay graph, marking points or sketching a decay curve (HL4), and plotting absorption data (HL5). The readings are given as numbers instead.
