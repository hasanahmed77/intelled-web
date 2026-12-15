# Pattern catalogue: Work, kinetic and potential energy, power (4PH1, spec 4D)

Written 2026-12-15 from the Pearson papers and mark schemes in `sources/physics/` (Jan 2023 – Jun 2026; examiner reports only for May 2023). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Work, kinetic and potential energy, power appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Jan 2023 | P1 | Q3 (a) | 4 | WP1 (force from work done) |
| Jan 2023 | P1R | Q6 (c) | 4 | WP4 (P = IV with unit) |
| May 2023 | P1 | Q7 | 9 | WP4 (show-that energy E = IVt), WP5 (complete a Sankey diagram, efficiency) |
| May 2023 | P1R | Q3 | 15 | WP2 (GPE formula, height), WP5 (efficiency, why energy is dissipated, Sankey) |
| May 2023 | P2 | Q3 (a(ii), a(iii), c) | 7 | WP3 (electron speed from KE), orbital speed in a screen pattern |
| Nov 2023 | P1 | Q12 | 13 | WP6 (energy transfers in a marble run), measure a speed, WP3 (energy lost from GPE − KE) |
| Nov 2024 | P1 | Q2 | 14 | WP3 (KE), WP2 (GPE = KE, height), sketch v–t for a jump, g on the Moon |
| May 2025 | P1 | Q6 | 12 | WP2 (show-that GPE running up steps), mean to 3 sf, WP4 (power), comment on a conclusion |
| May 2025 | P1R | Q11 (a) | 4 | WP3 (KE to 3 sf with grams) |
| Nov 2025 | P1 | Q4 | 6 | WP1 (show-that work), WP2 (mass from GPE), WP6 (energy can't be destroyed) |
| Jun 2026 | P1 | Q11 | 7 | WP1 (work done by friction = KE, multiple choice; braking force), WP6 (braking distance at double speed from a graph) |

Not found: every Paper 2 except May 2023 P2; Jan 2023 P1 (beyond Q3a); May 2024 P1, P1R; Jun 2026 P1R. **One question most Paper 1s (4–15 marks), calculation-heavy.**

## Patterns

### WP1 · Work done = force × distance
- **Setup:** a force moving an object along a road or ramp; friction stopping a vehicle.
- **Asked:** state the formula; work, force or distance; show that work is about a value; work done by friction equals the KE lost.
- **Marks:** formula B1; substitution M1, rearrangement M1, A1; kJ conversions; −1 POT.
- **Answer type:** `number` (M-17 for kJ); formula recall (M-16); multiple choice (M-13).
- **Common mistakes:** using the vertical height for work along a ramp.
- **Difficulty:** Easy W = Fd, Medium F from kJ, Hard friction work = KE then force.

### WP2 · Gravitational potential energy
- **Setup:** a load lifted, a student running upstairs (number of steps × step height), an athlete's jump.
- **Asked:** state GPE = mgh; height, mass or GPE; show that GPE is about a value.
- **Marks:** formula B1; substitution M1, rearrangement M1, A1; g = 9.8/9.81 allowed.
- **Answer type:** `number` (accept g = 10, 9.8, 9.81 results); formula recall (M-16).
- **Common mistakes:** grams not converted; forgetting to multiply step height by the number of steps.
- **Difficulty:** Easy GPE, Medium h from GPE, Hard multi-step heights.

### WP3 · Kinetic energy
- **Setup:** an athlete, a ball (g), an electron (standard form), a marble.
- **Asked:** state KE = ½mv²; KE (to 3 sf); speed from KE (square root); energy lost = GPE − KE.
- **Marks:** formula B1; substitution M1, (rearrangement for v² M1, square root M1), A1; sf mark.
- **Answer type:** `number` (sf, standard form); formula recall (M-16).
- **Common mistakes:** not squaring v; not square-rooting; ½ forgotten.
- **Difficulty:** Easy KE, Medium speed from KE, Hard standard-form masses.

### WP4 · Power as rate of energy transfer
- **Setup:** a student's power climbing stairs, a motor, an electrical device.
- **Asked:** P = E/t or P = W/t (and P = IV); mean time to 3 sf; mean power; give the unit.
- **Marks:** substitution M1, A1; unit B1; ecf from earlier parts.
- **Answer type:** `number` with required unit (M-17).
- **Difficulty:** Easy–Medium.

### WP5 · Sankey diagrams and efficiency of machines
- **Setup:** a motor lifting a load or spinning up; a partly completed Sankey diagram.
- **Asked:** fill in the missing energies and labels; calculate efficiency; justify why energy is dissipated (conservation, not 100% efficient).
- **Marks:** values and labels B1 each; useful and total selected M1, A1.
- **Answer type:** `number` and `text` boxes for the diagram; `written`.
- **Difficulty:** Medium.

### WP6 · Conservation of energy reasoning
- **Setup:** a marble run, a block pulled up a ramp, braking at double speed.
- **Asked:** describe the energy transfers (chemical → kinetic → gravitational → thermal); comment on a claim that energy is lost; how braking distance changes with speed (KE ∝ v²).
- **Marks:** "any four/five from" chains naming stores and pathways.
- **Answer type:** `written`.
- **Common mistakes:** "energy is destroyed"; doubling the distance for double speed.
- **Difficulty:** Medium–Hard.

## What this means for the build

1. **Markable now:** `number`, `text`, `written`.
2. Needed: **M-16** formula recall (three formulas here: W = Fd, GPE = mgh, KE = ½mv²).
3. Needed: **M-17** required units, kJ, POT penalty, and several accepted values for g.
4. Needed: **C-6** physics diagrams: Sankey diagrams with boxes, ramps.
5. **Typical marks:** 4–15, Paper 1.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 4D Work, kinetic and gravitational potential energy, power (4.11–4.17) | WP1, WP2, WP3, WP4, WP5, WP6 |

## Templates (2026-12-15)

Both papers: `content/physics/templates/p1/work-and-power/` and `p2/` (shared logic in `content/physics/lib/work-and-power.ts`). WP1–WP4 and WP6 are covered at their difficulties.

**Skipped until C-6:** completing a Sankey diagram (WP5: missing values and labels on the printed diagram). WP5's efficiency calculation and its "why is energy wasted" reasons are asked without the diagram.
