# Pattern catalogue: Conduction, convection and radiation (4PH1, spec 4C)

Written 2026-12-15 from the Pearson papers and mark schemes in `sources/physics/` (Jan 2023 – Jun 2026; examiner reports only for May 2023). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Conduction, convection and radiation appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Jan 2023 | P1 | Q10 | 11 | TH4 (sketch hot and cold temperatures against time), TH1 (explain the changes), TH3 (effect of a lid) |
| Jan 2023 | P1R | Q6 (a, b) | 6 | TH1 (cooling a chip: convection with a fan, conduction through a metal case) |
| May 2023 | P1 | Q8 | 6 | TH2 (white snow reflects radiation; metal conducts; convection above snow) |
| Nov 2023 | P1 | Q5 | 11 | TH5 (conduction in metal strips: safety, describe conduction, bar chart, reliability, evaluate) |
| May 2024 | P2 | Q3 | 8 | TH5 (method: colour vs infrared absorbed), TH4 (sketch the two curves) |
| Nov 2024 | P1 | Q10 | 10 | TH5 (coins on rods: variables, validity, reliability, bar chart) |
| May 2025 | P1R | Q4 | 13 | TH5 (control variables, design a method, bar chart, deduce the best conductor) |
| May 2025 | P2R | Q7 | 10 | TH2 (shiny surface), TH3 (lid), TH4 (tangent gradient in °C/min, sketch the no-lid curve) |
| Nov 2025 | P1 | Q11 | 5 | TH1 (convection current with a candle and two tubes) |
| Jun 2026 | P1R | Q3 (c) | 5 | TH3 (lid on a water bath: less energy lost) |

Not found: Jan 2023 P2, P2R; May 2023 P1R, P2, P2R; Nov 2023 P2; May 2024 P1, P1R, P2R; Nov 2024 P2; May 2025 P1, P2; Nov 2025 P2; Jun 2026 P1, P2, P2R. **Most sittings, usually a practical: 5–13 marks, almost all written.**

## Patterns

### TH1 · Explaining conduction and convection
- **Setup:** metal strips or rods heated at one end, a chip in a case, a fan, a candle in a box with two chimneys.
- **Asked:** describe conduction (particles vibrate more, pass on vibrations; free electrons in metals); explain a convection current (air heated, expands, less dense, rises; cooler denser air sinks to replace it); which method dominates in a design.
- **Marks:** "any three/four/five from" chains; diagrams can earn points.
- **Answer type:** `written`.
- **Common mistakes:** "heat rises"; "particles expand"; convection in solids.
- **Difficulty:** Easy name the method, Medium 3-mark chain, Hard 5-mark convection current.

### TH2 · Radiation and surfaces
- **Setup:** snow, a shiny cup, black solar panels, bottles of different colours.
- **Asked:** explain why white/shiny surfaces absorb or emit less infrared; why black is good for absorbing.
- **Marks:** good/poor absorber or emitter of infrared (B1) + consequence (B1).
- **Answer type:** `written`.
- **Common mistakes:** "shiny surfaces reflect heat back in" without infrared; "black attracts heat".
- **Difficulty:** Easy–Medium.

### TH3 · Reducing unwanted energy transfer
- **Setup:** lids, insulation, a vacuum flask, a wooden ring for safety.
- **Asked:** how a lid affects results or heating time; why insulation reduces loss.
- **Marks:** lid reduces evaporation/convection from the surface; less energy lost so less time to heat; up to 5 points.
- **Answer type:** `written`.
- **Difficulty:** Medium–Hard.

### TH4 · Temperature–time graphs
- **Setup:** hot and cold water exchanging energy, a cup cooling, bottles absorbing infrared.
- **Asked:** sketch the curves (one falling, one rising, curving towards a common temperature); draw a tangent and find a rate (°C per minute); sketch the curve without a lid.
- **Marks:** shapes, start values, common final temperature; tangent M1, gradient A1 (range).
- **Answer type:** `number` (range) for the gradient; sketching needed (M-9); graphs to read needed (C-6).
- **Difficulty:** Medium sketch, Hard tangent.

### TH5 · Thermal transfer investigations
- **Setup:** rods with wax or coins, temperature-sensitive strips, bottles near an infrared heater.
- **Asked:** independent, dependent and control variables; design or describe a method; how to improve validity or reliability (repeat, mean, same length/thickness); plot a bar chart; why a bar chart (categoric data); deduce the best conductor; evaluate a conclusion; safety.
- **Marks:** variables B1 each; method up to 6 points; bar chart: linear scale, bars, labels.
- **Answer type:** `text`, `written`; bar chart needed: plotting bars on a grid (M-18).
- **Common mistakes:** a line graph for categoric data; "repeat to make it accurate" (it's reliability).
- **Difficulty:** Easy name a variable, Medium reliability, Hard 5–6 mark method.

## What this means for the build

1. **Markable now:** `written` (most marks), `text`, `number`.
2. Needed: **M-18** plotting bar charts on a grid; **M-9** sketching temperature–time curves and tangents.
3. Needed: **C-6** physics diagrams: apparatus pictures (rods, boxes, cups), temperature–time graphs.
4. **Typical marks:** 5–13; this topic is heavily `written`, so it suits M-12 well.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 4C Thermal energy transfer: conduction, convection, radiation and insulation (4.6–4.10) | TH1, TH2, TH3, TH4, TH5 |

## Templates (2026-12-15)

Both papers: `content/physics/templates/p1/thermal-energy-transfer/` and `p2/` (shared logic in `content/physics/lib/thermal-energy-transfer.ts`). TH1, TH2, TH3 and TH5 are covered.

**Skipped until C-6, M-9 and M-18:**
- TH4 (all of it): sketching temperature–time curves (M-9), drawing a tangent on a printed graph and finding the rate (C-6, M-9).
- TH5: plotting the bar chart (M-18). The rest of TH5 (variables, reliability, why a bar chart, method, conclusion) is asked.
