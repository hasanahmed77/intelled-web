# Pattern catalogue: Change of state and specific heat capacity (4PH1, spec 5D)

Written 2026-12-15 from the Pearson papers and mark schemes in `sources/physics/` (Jan 2023 – Jun 2026; examiner reports only for May 2023). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Change of state and specific heat capacity appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Jan 2023 | P2 | Q2 | 8 | CS1 (particle arrangement and movement, solid vs liquid), CS3 (energy to warm melted water) |
| Jan 2023 | P2R | Q6 | 11 | CS4 (method for the SHC of water), CS3 (energy to a boiler's water), CS6 (larger temperature change in air) |
| May 2023 | P2 | Q2 | 8 | CS1 (particles in chocolate), multiple choice apparatus, CS2 (sketch heating with melting) |
| May 2023 | P2 | Q8 | 7 | CS4 (method for the SHC of a solid block), CS6 (advantage of a high SHC) |
| May 2023 | P2R | Q5 | 7 | CS6 (define SHC), CS3 (show-that SHC of a solid; reason for difference) |
| Nov 2023 | P2 | Q3 | 11 | CS4 (method with a heater and joulemeter), CS3 (SHC of water; why energy is not all retained) |
| Nov 2023 | P2 | Q5 (b) | 6 | CS2 (which stages are changes of state), CS1 (gas vs solid), CS5 (KE constant during a change) |
| May 2024 | P2 | Q8 (b, c) | 12 | CS5 (energy of molecules as water heats), CS3 (E = IVt then mass from ΔQ = mcΔT), CS1 (gas), CS5 (evaporation vs boiling) |
| May 2024 | P2R | Q3 | 7 | CS1 (draw liquid and gas particles), CS2 (sketch a cooling curve with values) |
| Nov 2024 | P2 | Q5 | 10 | CS4 (method for the SHC of a liquid), CS2 (multiple choice: what is happening on a flat section), CS3 (SHC from a graph) |
| Nov 2025 | P2 | Q7 | 9 | apparatus, multiple choice dependent variable, CS3 (mass from energy), CS1 (gas), CS2 (changes to the graph for a different metal) |
| Jun 2026 | P2 | Q1 | 8 | apparatus, CS2 (multiple choice temperature change from a graph), CS3 (energy then SHC) |
| Jun 2026 | P2R | Q5 | 9 | CS5 (melting in the hand, particle explanation), CS3 (mass to 3 sf with J/g °C) |

Not found: every Paper 1 and 1R (this is P content, Paper 2 only); May 2025 P2, P2R. **Nearly every Paper 2 or 2R (6–12 marks): particle descriptions plus an SHC practical or calculation.**

## Patterns

### CS1 · Particles in solids, liquids and gases
- **Asked:** compare arrangement (regular and touching / random and touching / far apart); describe motion (vibrate about fixed positions / move past each other / fast and random); draw particles in a liquid and a gas.
- **Marks:** one point per accepted comparison; diagrams credited.
- **Answer type:** `written`; drawing particle diagrams needed (M-9).
- **Common mistakes:** "particles in a liquid are far apart"; "particles in a solid don't move".
- **Difficulty:** Easy–Medium.

### CS2 · Heating and cooling curves
- **Setup:** a substance heated or cooled through a change of state; a curve with labelled stages.
- **Asked:** sketch the curve (rise, flat at the melting/boiling point, rise); add axis values; which stages are changes of state; what is happening between two points (melting, freezing, boiling, condensing); read a temperature change; how the graph changes for another material.
- **Marks:** shape and flat sections B1 each; values B1.
- **Answer type:** multiple choice (M-13); `set` of stage letters; `number` (graph reading); sketching needed (M-9); graphs to read needed (C-6).
- **Difficulty:** Easy name the stage, Medium read, Hard sketch with values.

### CS3 · Calculations with ΔQ = mcΔT (and E = IVt)
- **Setup:** water, a metal block, gallium, a liquid on a heater; the formula is given.
- **Asked:** temperature change first; energy; mass; SHC (show that it is about a value); energy from a heater (E = IVt, minutes to seconds) then SHC or mass; answer to 3 sf; units J/kg °C or J/g °C.
- **Marks:** ΔT B1 or M1; substitution M1, rearrangement M1, A1; −1 POT.
- **Answer type:** `number` (sf); unit consistency with grams (M-17).
- **Common mistakes:** using a final temperature as ΔT; minutes not converted; g vs kg.
- **Difficulty:** Easy energy, Medium rearranged, Hard two-step with E = IVt.

### CS4 · Measuring specific heat capacity
- **Setup:** a block or beaker with heater, thermometer, joulemeter or ammeter and voltmeter, insulation.
- **Asked:** describe a method (5–6 marks); why measured values differ from the true value (energy lost to surroundings, the beaker); improvements.
- **Marks:** "any five from": mass on a balance, initial and final temperature, energy from joulemeter or VIt, time, insulation, calculation.
- **Answer type:** `written`.
- **Difficulty:** Hard.

### CS5 · Energy during a change of state
- **Asked:** whether particles' kinetic energy changes while melting (no: temperature constant, energy breaks bonds); how molecules' energy changes as water heats; evaporation vs boiling (surface only, any temperature).
- **Marks:** claim B1 + reasons.
- **Answer type:** `written`.
- **Common mistakes:** "temperature rises while melting"; "evaporation needs 100 °C".
- **Difficulty:** Medium–Hard.

### CS6 · What specific heat capacity means
- **Asked:** define SHC (energy to raise 1 kg by 1 °C); advantage of a high SHC in heating; why air warms more than water for the same energy.
- **Marks:** B1 per part of the definition; reasoning chain.
- **Answer type:** `written`.
- **Difficulty:** Easy define, Medium explain.

## What this means for the build

1. **Markable now:** `number`, `set`, `written`.
2. Needed: **M-13** multiple choice; **M-9** drawing particles and sketching heating curves.
3. Needed: **C-6** physics diagrams: heating curves with labelled stages, SHC apparatus.
4. Needed: **M-17** J/g °C and J/kg °C, POT penalty.
5. **Typical marks:** 6–12, Paper 2 only.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 5D Change of state and specific heat capacity (5.8P–5.14P) | CS1, CS2, CS3, CS4, CS5, CS6 |

## Templates (2026-12-21)

Paper 2: `content/physics/templates/p2/change-of-state/` (shared logic in `content/physics/lib/change-of-state.ts`). CS1–CS6 are covered. CS2's heating curve is described in words (temperatures and stages), so students still name the stages and the processes.

**Skipped:**
- Drawing particles in a liquid or gas (CS1) and sketching a heating curve with values (CS2) need M-9.
- Reading a plotted heating curve (CS2) needs C-6.
- "Give the unit" of specific heat capacity: the unit matcher accepts "J/kg" for "J/kg °C" (see the backlog), so the unit is stated in the box label instead.
