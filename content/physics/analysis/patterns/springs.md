# Pattern catalogue: Springs and elastic behaviour (4PH1, spec 1G)

Written 2026-12-15 from the Pearson papers and mark schemes in `sources/physics/` (Jan 2023 – Jun 2026; examiner reports only for May 2023). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Springs and elastic behaviour appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Jan 2023 | P1 | Q1 | 5 | SP1 (define elastic), SP2 (sketch a Hooke's law graph) |
| May 2023 | P1R | Q8 | 7 | SP3 (lengths of a loaded spring), SP5 (vibrating masses on a distance–time graph) |
| May 2024 | P1 | Q5 | 11 | SP2 (sketch), SP5 (resultant force and acceleration on release, how it changes) |
| May 2024 | P1 | Q10 (b, c) | 13 | SP4 (bending strip: variables, measuring, plot, evaluate a conclusion) |
| May 2024 | P1R | Q9 | 15 | SP1 (energy store, loading/unloading curve), SP5 (height a band reaches, forces on the way up) |
| May 2025 | P1R | Q9 | 14 | SP5 (energy transfers in a vibrating spring; shock absorber generating electricity) |
| Jun 2026 | P1 | Q4 | 13 | SP4 (plan a wire-stretching investigation with safety; variables), SP1 (interpret the graph, elastic limit) |

Not found: every Paper 2 and Paper 2R; Jan 2023 P1R; May 2023 P1; Nov 2023 P1; Nov 2024 P1; May 2025 P1; Nov 2025 P1; Jun 2026 P1R. **Paper 1 only, about every other sitting, usually a long practical question.**

## Patterns

### SP1 · Elastic behaviour and force–extension graphs
- **Setup:** a spring, wire or rubber band; a force–extension graph (straight, then curving; or loading and unloading curves).
- **Asked:** what elastic behaviour means; the energy store that increases (elastic); how a graph shows (non-)Hooke's-law behaviour; what the elastic limit or limit of proportionality means; what happens if the load is removed before or after point X.
- **Marks:** returns to original shape/length (B1) when the load is removed (B1); linear region = Hooke's law; "returns to the origin" = elastic.
- **Answer type:** `written`; `text` for the energy store (elastic, elastic potential); graph to read needed: rendered force–extension graph (C-6).
- **Common mistakes:** "returns to its shape" without "when the force is removed"; calling any curve "elastic".
- **Difficulty:** Easy the energy store, Medium define elastic, Hard interpret loading/unloading curves.

### SP2 · Sketch a graph showing Hooke's law
- **Setup:** a spring or material that obeys Hooke's law.
- **Asked:** sketch force against extension and label the axes.
- **Marks:** axes labelled force/load and extension (either orientation), straight line of positive gradient, through the origin.
- **Answer type:** needed: a sketch-graph input (M-9) — or, until then, a `text`/multiple-choice choice of graph shapes (M-13).
- **Common mistakes:** axes labelled "length" instead of extension; line not through the origin.
- **Difficulty:** one level (Easy).

### SP3 · Extension and length
- **Setup:** a spring's length with and without masses, or a diagram with a scale.
- **Asked:** original length; predicted length after the load is removed; a height or extension measured from a scale diagram.
- **Marks:** B1 each; scale diagrams: measure M1, × scale A1.
- **Answer type:** `number` (range for scale readings).
- **Common mistakes:** giving extension when length is asked.
- **Difficulty:** Easy subtraction, Medium predict, Hard scale reading.

### SP4 · Investigating stretching or bending (practical)
- **Setup:** a wire, spring or a strip clamped to a bench with loads.
- **Asked:** describe a method (what to measure, with what, how to find the extension, safety: goggles, a box to catch masses); tick or name independent, dependent and control variables; how to measure a height accurately; plot results and draw a best-fit curve; evaluate a conclusion against data.
- **Marks:** method marking points (original length, add loads, measure new length, extension = new − original, repeat over a range, a safety point), capped; variables one per row; plotting: points and curve; evaluation: compare the claim with two data points.
- **Answer type:** `written` (method, evaluation); variables needed: tick table (M-14) or `text` boxes; plotting needed: M-18.
- **Common mistakes:** measuring length not extension; no safety point; control variables given as "same load".
- **Difficulty:** Easy name a variable, Medium tick table, Hard 5-mark method with safety.

### SP5 · Forces and energy in a stretched or vibrating system
- **Setup:** a mass on a spring released from below its rest position; a rubber band fired upwards; a shock absorber with a magnet and coil.
- **Asked:** resultant force and its direction at release; acceleration (F = ma); how the acceleration changes as it rises; energy transfers until it stops (elastic → kinetic → gravitational → thermal); height reached (v² = u² + 2as or mgh = ½mv², 2 sf); how a shock absorber generates electricity; why a bumpier road gives more.
- **Marks:** resultant M1 + direction B1; F = ma M1 M1 A1; explanations "any n from" lists (up to 6 marks, levels of response not used).
- **Answer type:** `number`, `text` (direction), `written` for chains of energy transfers; multiple choice needed (M-13).
- **Common mistakes:** energy "lost" without saying where; forgetting the weight in the resultant.
- **Difficulty:** Easy resultant, Medium acceleration with ecf, Hard 5–6 mark energy-transfer account.

## What this means for the build

1. **Markable now:** `number`, `text`, `written` (most marks here are written).
2. Needed: **M-9** sketch graphs (Hooke's law); **M-18** plotting results and a curve of best fit.
3. Needed: **M-14** tick tables for variables; **M-13** multiple choice.
4. Needed: **C-6** physics diagrams: springs with scales, force–extension graphs.
5. **Typical marks:** 5–15, Paper 1.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 1G Springs, Hooke's law and elastic behaviour (1.22–1.24) | SP1, SP2, SP3, SP4, SP5 |

## Templates (2026-12-22)

`content/physics/templates/p<n>/springs/` (shared logic in `content/physics/lib/springs.ts`): SP1–SP5 on both papers.

**Skipped:** sketching the Hooke's law graph (SP2: M-9; its features are sorted in a tick table), drawn graphs and scale diagrams (C-6), plotting (SP4: M-18), and the shock absorber with a magnet and coil (SP5: covered in motor-effect-and-induction).
