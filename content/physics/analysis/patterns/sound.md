# Pattern catalogue: Sound (4PH1, spec 3F)

Written 2026-12-15 from the Pearson papers and mark schemes in `sources/physics/` (Jan 2023 – Jun 2026; examiner reports only for May 2023). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Sound appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Jan 2023 | P2 | Q7 | 10 | SO3 (microphone, frequency from a trace, speed), adjust the timebase |
| May 2023 | P2R | Q7 | 9 | SO1 (tick audible frequencies), SO2 (draw a lower, quieter trace), SO4 (speed from a temperature formula, wavelength) |
| Nov 2023 | P2 | Q7 (a, b) | 4 | SO3 (period from a trace, frequency) |
| May 2024 | P2 | Q5 | 8 | SO2 (pitch is frequency), SO1 (which bar is a human), SO3 (show-that period, draw the trace) |
| May 2024 | P2R | Q7 | 9 | SO4 (echo method: why not nearer, anomaly, mean, speed) |
| May 2024 | P2R | Q9 | 9 | SO3 (draw a trace from f and amplitude), SO4 (test f × λ = constant) |
| Nov 2024 | P2 | Q8 | 11 | SO4 (measure distance, speed, evaluate, improve) |
| May 2025 | P2 | Q2 | 6 | SO1 (human range, ticks), SO2 (x-axis is time; quieter, lower trace) |
| May 2025 | P2R | Q8 | 6 | SO1 (upper limit), SO3 (can humans hear this trace?), new settings |
| Nov 2025 | P2 | Q4 | 9 | SO3 (method with an oscilloscope; period and frequency) |
| Jun 2026 | P2 | Q6 | 11 | SO1 (range), SO3 (measure a period; frequency), bar chart of animals' hearing |
| Jun 2026 | P2R | Q8 (b) | 4 | SO3 (how to use the oscilloscope settings) |

Not found: every Paper 1 and 1R; Jan 2023 P2R; May 2023 P2. **Every Paper 2 except two: 4–11 marks, mostly oscilloscope work.**

## Patterns

### SO1 · Range of human hearing
- **Setup:** a list or bar chart of frequencies (Hz, kHz); animals' hearing ranges.
- **Asked:** the human range (multiple choice); maximum frequency; tick which sounds can be heard; which bar is a human.
- **Marks:** B1 (20–20 000 Hz); tick tables by rows.
- **Answer type:** multiple choice needed (M-13); tick table needed (M-14); `number` (20 000 Hz, with kHz accepted, M-17).
- **Difficulty:** Easy.

### SO2 · Pitch, loudness and traces
- **Setup:** an oscilloscope trace on a grid.
- **Asked:** which property sets pitch (frequency) or loudness (amplitude); draw a trace that is quieter and/or lower or higher pitched; name the x-axis variable (time).
- **Marks:** lower amplitude throughout B1; longer period throughout B1.
- **Answer type:** `text`; drawing a trace needed: draw on a grid (M-9).
- **Common mistakes:** changing amplitude when only pitch should change; "timebase" for the axis.
- **Difficulty:** Easy which property, Medium draw one change, Hard draw two changes.

### SO3 · Frequency from an oscilloscope trace
- **Setup:** a trace with timebase (s/ms/µs per square) and y-gain settings; a microphone.
- **Asked:** name the microphone; period from the squares (several cycles averaged); frequency (f = 1/T); show that a period is a value; draw the trace for a given f; describe how to measure f (steady trace, adjust timebase, count squares over several cycles); can humans hear it.
- **Marks:** squares for one period M1 (range), × timebase M1, f = 1/T A1; method points (up to 5).
- **Answer type:** `number` (ranges for squares, ms ↔ s, M-17); `written` (method); trace drawing needed (M-9); traces to read needed (C-6).
- **Common mistakes:** counting peaks not periods; forgetting the ms → s conversion.
- **Difficulty:** Easy frequency from a given period, Medium period from a trace, Hard method or a trace drawn from settings.

### SO4 · Measuring the speed of sound
- **Setup:** an echo from a wall with a stopwatch (clapping or blocks), two microphones, a formula with temperature in kelvin.
- **Asked:** a way to measure the distance (trundle wheel, tape); why stand far from the wall; circle and explain an anomaly; mean (sensible decimal places); speed (distance × 2 for an echo, ÷ number of claps); evaluate the method; improve it; speed from a temperature formula then wavelength.
- **Marks:** mean M1 (anomaly excluded) A1 + dp B1; speed: substitution with ×2 M1, A1; evaluation "any four from" (repeats, reaction time, short times, use of light gates/microphones).
- **Answer type:** `number`; `written`; anomaly choice needed (M-13).
- **Common mistakes:** missing the ×2 for an echo; reaction time not discussed.
- **Difficulty:** Easy mean, Medium speed from an echo, Hard 4-mark evaluation.

## What this means for the build

1. **Markable now:** `number`, `text`, `written`.
2. Needed: **C-6** physics diagrams: oscilloscope screens with a trace, timebase and gain settings.
3. Needed: **M-9** drawing traces on an oscilloscope grid; **M-13** / **M-14** choices and tick tables.
4. Needed: **M-17** prefixes (ms, µs, kHz).
5. **Typical marks:** 4–11, Paper 2.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 3F Sound: longitudinal waves, speed of sound, oscilloscope, pitch and loudness (3.23–3.29P) | SO1, SO2, SO3, SO4 |

## Templates (2026-12-22)

`content/physics/templates/p<n>/sound/` (shared logic in `content/physics/lib/sound.ts`): sound waves (3.23) on both papers; SO1–SO4 are Physics-only (3.24P–3.29P), Paper 2 only.

**Skipped:** reading and drawing oscilloscope traces (SO2, SO3: C-6, M-9); the trace is given as squares and a timebase.
