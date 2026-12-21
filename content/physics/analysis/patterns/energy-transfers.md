# Pattern catalogue: Energy stores, transfers and efficiency (4PH1, spec 4A–4B)

Written 2026-12-15 from the Pearson papers and mark schemes in `sources/physics/` (Jan 2023 – Jun 2026; examiner reports only for May 2023). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Energy stores, transfers and efficiency appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Jan 2023 | P1 | Q3 (b) | 7 | ET3 (draw a Sankey diagram from an efficiency), ET1 (tick how each store changes) |
| Jan 2023 | P2 | Q4 | 10 | ET4 (squash ball bounce vs temperature: variables, scale reading, 6-mark plan) |
| May 2023 | P1R | Q9 (b) | 3 | ET1 (why brakes get hot) |
| Nov 2024 | P2 | Q7 | 9 | ET1 (turbine stores at rest, at full and constant speed), ET2 (efficiency from KE gained) |

Not found: all other sittings as a main question. **Energy-store language and efficiency also appear inside work-and-power (Sankey diagrams, efficiency of a motor), energy resources and springs; this topic's own questions are short.**

## Patterns

### ET1 · Energy stores and transfers
- **Setup:** a truck pulled uphill, braking, a turbine speeding up then turning steadily, a stretched band.
- **Asked:** name stores (kinetic, gravitational, elastic, thermal, chemical, nuclear) and transfer pathways (mechanically, electrically, by heating, by radiation); tick whether each store increases, decreases or stays the same; describe the changes; why brakes get hot.
- **Marks:** store named + direction of change (B1 each); "heat" rejected for thermal store; tick rows one each.
- **Answer type:** `written` (accepted store names); tick table needed (M-14).
- **Common mistakes:** "heat energy" instead of the thermal store; "energy is used up".
- **Difficulty:** Easy name a store, Medium tick table, Hard describe a sequence.

### ET2 · Efficiency
- **Setup:** useful and total energies or powers (or a Sankey diagram); a turbine given wind energy and blade KE.
- **Asked:** state the formula; calculate efficiency (decimal or %); useful output from efficiency.
- **Marks:** formula B1; KE = ½mv² where needed M1; substitution M1, A1 (decimal or %).
- **Answer type:** `number` accepting both 0.25 and 25% (needed: percentage-or-decimal equivalence in M-17); formula recall (M-16).
- **Common mistakes:** dividing total by useful; giving > 100%.
- **Difficulty:** Easy from two energies, Medium from a Sankey diagram, Hard with KE first.

### ET3 · Sankey diagrams
- **Setup:** an efficiency or a set of energies.
- **Asked:** draw or complete a Sankey diagram (one input, useful and wasted outputs, widths to scale, labels).
- **Marks:** one input two outputs B1; widths in proportion B1; labels B1.
- **Answer type:** completing a Sankey diagram's numbers and labels: `number` + `text` boxes; drawing it to scale needed (M-9).
- **Difficulty:** Medium complete, Hard draw.

### ET4 · Planning an energy investigation
- **Setup:** a bouncing ball at different temperatures and similar.
- **Asked:** independent/dependent variables; a measurement from a scale drawing; a 6-mark plan (apparatus, measurements, control variables).
- **Marks:** 6 marks from apparatus, how to set and measure the temperature, how to measure the bounce height (eye level, ruler), repeats, control variables.
- **Answer type:** `text`; `number` (scale reading); `written` (plan).
- **Difficulty:** Hard.

## What this means for the build

1. **Markable now:** `number`, `text`, `written`.
2. Needed: **M-14** tick tables (store increases/decreases/same); **M-9** drawing Sankey diagrams.
3. Needed: **M-17** efficiency as a decimal or a percentage; **M-16** formula recall.
4. **Typical marks:** 3–10.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 4A Units (4.1) | ET2 |
| 4B Energy stores, conservation of energy, efficiency and Sankey diagrams (4.2–4.5) | ET1, ET2, ET3, ET4 |

## Templates (2026-12-21)

Both papers: `content/physics/templates/p<n>/energy-transfers/` (shared logic in `content/physics/lib/energy-transfers.ts`). ET1–ET4 are covered. ET1 uses a tick table (M-14) for stores increasing, decreasing or staying the same, and adds a calculation to each energy sequence on hard. ET2 asks efficiency from powers and from kinetic energy (WP5 in work and power already asks the efficiency of machines from energies).

**Skipped until M-9:** drawing a Sankey diagram to scale (ET3). Its missing energies and arrow widths in squares are asked instead.
