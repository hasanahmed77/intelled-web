# Pattern catalogue: The motor effect and electromagnetic induction (4PH1, spec 6D–6E)

Written 2026-12-15 from the Pearson papers and mark schemes in `sources/physics/` (Jan 2023 – Jun 2026; examiner reports only for May 2023). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where The motor effect and electromagnetic induction appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Jan 2023 | P1 | Q2 (d) | 3 | MI4 (why a voltage is induced; two ways to increase it) |
| Jan 2023 | P1R | Q11 (b, c) | 6 | MI1 (force arrow on a wire), MI4 (which way to move the wire; why a current is induced) |
| May 2023 | P1 | Q12 | 10 | MI4 (metal detector: field from a coil, a.c. vs d.c., induced current in a ring), MI3 (loudspeaker) |
| May 2023 | P1R | Q4 (d) | 4 | MI1 (force arrow; two changes to reduce the force) |
| Nov 2023 | P1 | Q9 (b) | 6 | MI5 (how a generator works; reduce its output; a.c. vs d.c.) |
| May 2024 | P1R | Q10 | 9 | MI5 (wind generator; diode for d.c.; current with wind speed), mean current from E = IVt |
| Nov 2024 | P1 | Q5 (b, c) | 6 | MI1 (force arrow), MI2 (why a loop turns but stops at vertical) |
| May 2025 | P1 | Q5 | 6 | MI2 (6 marks: why a d.c. motor keeps turning — brushes and split-ring commutator) |
| May 2025 | P1 | Q10 | 11 | MI1 (force on a rod from a balance reading; plot, best fit, a line for a change) |
| Nov 2025 | P1 | Q6 (b) | 9 | MI1 (variables tick table, plot force vs length, best fit, line for a smaller current) |
| Jun 2026 | P1 | Q8 | 7 | MI3 (loudspeaker), MI3 (loudspeaker used as a microphone) |
| Jun 2026 | P2R | Q8 (a) | 5 | MI3 (moving-coil microphone; loud sounds damage it) |

Not found: Jan 2023 P2, P2R; May 2023 P1R main, P2, P2R; Nov 2023 P2; May 2024 P1, P2, P2R; Nov 2024 P2; May 2025 P1R, P2, P2R; Nov 2025 P2; Jun 2026 P1R, P2. **On most Paper 1s (3–11 marks); two-thirds written explanations, the rest practical graphs and force arrows.**

## Patterns

### MI1 · Force on a current-carrying wire
- **Setup:** a wire between poles; a rod on a balance; force vs length or current.
- **Asked:** draw an arrow for the force (left-hand rule); changes that increase or decrease the force (current, field strength, length); force from a change in balance reading (g to kg, × g); variables tick table; plot, best fit; sketch the line for a smaller current.
- **Marks:** arrow direction B1 + vertical B1; changes B1 each; calculation M1 M1 A1; plot marks.
- **Answer type:** direction as a word choice (M-15) or arrow drawing (M-9); `written`; `number`; tick table (M-14); plotting (M-18).
- **Difficulty:** Easy changes, Medium direction, Hard balance calculation.

### MI2 · The d.c. motor
- **Asked:** why the loop turns (forces on opposite sides in opposite directions, a turning effect); why it stops at vertical without a commutator; how the split-ring commutator and brushes reverse the current every half turn.
- **Marks:** up to 6 points (6-mark extended).
- **Answer type:** `written`.
- **Common mistakes:** "the commutator reverses the magnet"; no mention of every half turn.
- **Difficulty:** Hard.

### MI3 · Loudspeakers and microphones
- **Asked:** how a loudspeaker makes sound (a.c. in the coil, field interacts with the magnet, force changes direction, cone vibrates at the same frequency); how a microphone produces a signal (cone vibrates, coil moves in the field, voltage induced); why loud sounds may damage it.
- **Marks:** "any three/four from" chains.
- **Answer type:** `written`.
- **Difficulty:** Medium–Hard.

### MI4 · Electromagnetic induction
- **Asked:** why a voltage is induced (conductor cuts field lines, or the field changes); how to increase it (faster, stronger magnet, more turns); which way to move a wire; an induced alternating current in a nearby ring.
- **Marks:** B1 per idea.
- **Answer type:** `written`; short `written` lists.
- **Common mistakes:** moving the wire parallel to the field; "the magnet makes electricity".
- **Difficulty:** Easy increase, Medium explain, Hard changing field.

### MI5 · Generators, a.c. and d.c.
- **Asked:** how a generator produces a current (coil rotates, cuts field lines, voltage induced, alternating as the coil turns); how to change its output; difference between a.c. and d.c.; why a diode is used to charge a battery.
- **Marks:** chains; B1 per difference.
- **Answer type:** `written`.
- **Difficulty:** Medium.

## What this means for the build

1. **Markable now:** `written` (most of this topic), `number`.
2. Needed: **M-15** choosing a direction; **M-9** force arrows and sketch lines on a graph; **M-14** variable tick tables; **M-18** plotting.
3. Needed: **C-6** physics diagrams: wires between poles, a coil motor with commutator, a generator, a loudspeaker.
4. **Typical marks:** 3–11, Paper 1.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 6D The motor effect and the left-hand rule (6.12–6.14) | MI1, MI2, MI3 |
| 6E Electromagnetic induction and generators (6.15, 6.16) | MI3, MI4, MI5 |

## Templates (2026-12-22)

`content/physics/templates/p<n>/motor-effect-and-induction/` (shared logic in `content/physics/lib/motor-effect-and-induction.ts`): MI1–MI5 on both papers.

**Skipped:** drawing the force arrow (MI1: M-9; the direction is chosen instead) and plotting force against current (M-18).
