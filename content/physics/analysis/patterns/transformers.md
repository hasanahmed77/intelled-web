# Pattern catalogue: Transformers and transmission (4PH1, spec 6F)

Written 2026-12-15 from the Pearson papers and mark schemes in `sources/physics/` (Jan 2023 – Jun 2026; examiner reports only for May 2023). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Transformers and transmission appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Jan 2023 | P2R | Q5 | 9 | TR2 (why a label shows step-down), TR3 (show about 100% efficient), TR1 (formula; secondary turns) |
| May 2023 | P2 | Q6 | 9 | TR4 (why step up for the grid), TR1 (formula; secondary turns), TR2 (why not with d.c.) |
| Nov 2023 | P2 | Q4 | 10 | energy transferred, TR2 (6 marks: how a transformer works — two coils, iron core, a.c.), change the primary to raise output |
| May 2024 | P2R | Q4 | 6 | TR4 (draw transformers into a transmission diagram; why low current is efficient) |
| May 2025 | P2 | Q7 | 14 | TR1 (formula; output voltage), TR3 (efficiency from P = IV), TR4 (5 marks: transformers in transmission) |
| May 2025 | P2R | Q4 | 7 | TR2 (structure of a step-up transformer), TR3 (formula Vp Ip = Vs Is; output voltage) |
| Nov 2025 | P2 | Q5 (b) | 6 | TR1 (formula; input voltage), TR2 (name the type; a.c.) |

Not found: every Paper 1 and 1R (P content, Paper 2 only); Jan 2023 P2; May 2023 P2R; May 2024 P2; Nov 2024 P2; Jun 2026 P2, P2R. **Most Paper 2 sittings (6–14 marks).**

## Patterns

### TR1 · Turns ratio (Vp/Vs = Np/Ns)
- **Asked:** state the formula; secondary or primary turns, output or input voltage; kV values.
- **Marks:** formula B1; substitution M1, rearrangement M1, A1 (2 sf); −1 POT.
- **Answer type:** `number`; formula recall (M-16); kV (M-17).
- **Common mistakes:** inverting the ratio; kV vs V.
- **Difficulty:** Easy output voltage, Medium turns, Hard with kV.

### TR2 · How a transformer works
- **Asked:** describe the structure (two coils on an iron core); explain how it works (a.c. in primary, changing field in the core, induces a.c. voltage in secondary); why not with d.c.; step-up or step-down from data; type of current; how to change the primary for a larger output.
- **Marks:** up to 6 points; B1 for naming.
- **Answer type:** `written`; `text` (step-up/step-down, a.c.) — word choice (M-15).
- **Common mistakes:** "current flows through the core"; "a transformer makes energy".
- **Difficulty:** Easy name, Hard 6-mark explanation.

### TR3 · Power and efficiency (Vp Ip = Vs Is)
- **Asked:** state the 100%-efficient formula; output voltage or current; show a transformer is about 100% efficient; efficiency from input and output powers.
- **Marks:** P = IV for both sides M1 M1; efficiency M1, A1.
- **Answer type:** `number`; formula recall (M-16).
- **Difficulty:** Medium–Hard.

### TR4 · Transmitting electricity
- **Asked:** why a step-up transformer is used (higher voltage, lower current, less heating, less energy lost); draw step-up and step-down transformers in a power-station-to-user diagram.
- **Marks:** chains (up to 5); drawing B1 each.
- **Answer type:** `written`; placing transformers on a diagram needed (M-9, or a labelled-slot choice M-15).
- **Difficulty:** Medium–Hard.

## What this means for the build

1. **Markable now:** `number`, `written`, `text`.
2. Needed: **M-16** formula recall (two formulas); **M-17** kV and POT.
3. Needed: **C-6** physics diagrams: transformer cores and coils, transmission system.
4. **Typical marks:** 6–14, Paper 2 only.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 6F Transformers and the transmission of electricity (6.17P–6.20P) | TR1, TR2, TR3, TR4 |

## Templates (2026-12-21)

Paper 2: `content/physics/templates/p2/transformers/` (shared logic in `content/physics/lib/transformers.ts`). TR1–TR4 are covered. Both formulas were added to `lib/common.ts` for recall, with `V_p`-style subscripts accepted. TR4 places the step-up and step-down transformers with labelled gaps (M-15), so no diagram is needed.

**Skipped until C-6:** labelling a diagram of the transformer's core and coils. Its structure is asked in words instead.
