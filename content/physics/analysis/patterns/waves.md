# Pattern catalogue: Properties of waves (4PH1, spec 3A–3C)

Written 2026-12-15 from the Pearson papers and mark schemes in `sources/physics/` (Jan 2023 – Jun 2026; examiner reports only for May 2023). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Properties of waves appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Jan 2023 | P1 | Q9 | 11 | WV2 (measure amplitude and wavelength), WV3 (microwave frequency), WV5 (test an inverse proportion claim) |
| Jan 2023 | P1R | Q10 (b) | 4 | WV4 (Doppler: sound from a rising firework) |
| May 2023 | P1 | Q4 | 10 | WV3 (radar wavelength), WV5 (reflected wavefronts; why the wavelength is shorter in rock) |
| May 2023 | P1 | Q6 (a(iii)) | 3 | WV1 (transverse vs longitudinal) |
| May 2023 | P1R | Q5 | 6 | WV4 (car horn heard by driver and bystander) |
| Nov 2024 | P1 | Q8 | 8 | WV1, WV4 (whales), WV3 (frequency of light) |
| May 2025 | P1 | Q8 | 11 | WV1 (define transverse), WV2 (wavelength from a scale diagram), WV3, WV4 (ripple tank: moving dipper) |
| May 2025 | P1R | Q11 (b) | 6 | WV4 (radar on a moving ball: show-that frequency change, explain) |
| Nov 2025 | P1 | Q10 (a) | 2 | WV1 (what a wave is) |
| Jun 2026 | P2 | Q8 (a, b) | 5 | WV4 (direction from wavefronts; why no Doppler shift between orbiting craft) |

Not found: Jan 2023 P2, P2R; May 2023 P2, P2R; Nov 2023 P1, P2; May 2024 all papers; Nov 2024 P2; May 2025 P2, P2R; Nov 2025 P2; Jun 2026 P1, P1R, P2R. **Most Paper 1s; the wave equation also appears in light, sound and EM questions.**

## Patterns

### WV1 · Describing waves
- **Setup:** a wave on a rope, water waves, sound, light.
- **Asked:** what a wave is (transfers energy/information without matter); define transverse; difference between transverse and longitudinal (diagrams allowed); define amplitude, wavelength, frequency, period, wavefront.
- **Marks:** oscillations/vibrations (B1) perpendicular / parallel to the direction of energy transfer (B1); labelled diagrams can earn the marks.
- **Answer type:** `written`.
- **Common mistakes:** "waves move up and down" without a direction of travel; confusing wavelength and amplitude.
- **Difficulty:** Easy define, Medium compare, Hard 3 marks with both types.

### WV2 · Measuring from wave diagrams
- **Setup:** a drawn wave or a wavefront diagram with a scale.
- **Asked:** amplitude or wavelength by measuring (ruler), with a scale factor.
- **Marks:** measurement within a range B1; × scale B1.
- **Answer type:** `number` (range); needed: a printed-scale wave diagram (C-6) — measuring on screen is unreliable, so give the grid or values.
- **Difficulty:** Easy amplitude, Medium with a scale factor.

### WV3 · v = fλ and f = 1/T
- **Setup:** radio, microwave, light, water or sound waves with two of speed, frequency, wavelength, period (kHz, MHz, cm, nm).
- **Asked:** state the formula; calculate the third quantity; period from frequency.
- **Marks:** formula B1; (conversion), substitution M1, rearrangement M1, A1; −1 POT.
- **Answer type:** `number` with units and prefixes, standard form for light (M-17); formula recall (M-16).
- **Common mistakes:** MHz, nm or cm not converted; rearranging wrongly for λ.
- **Difficulty:** Easy v from f and λ, Medium λ with a prefix, Hard standard form with conversions.

### WV4 · The Doppler effect
- **Setup:** a moving car horn, a rising firework, swimming whales, a dipper moving in a ripple tank, radar off a moving ball, spacecraft orbiting together.
- **Asked:** which way the source moves (from wavefront spacing); explain the change in frequency heard by an observer ahead/behind; discuss what the driver vs the bystander hears; show the frequency change from a given formula; why there is no shift with no relative motion.
- **Marks:** point lists (wavefronts compressed ahead / spread behind; wavelength shorter, frequency higher; no change for the driver; relative velocity zero → no shift); 6-mark discussion as "any six".
- **Answer type:** `written`; `number` for the show-that; direction needed: multiple choice (M-13).
- **Common mistakes:** "the sound gets louder" instead of higher pitch; saying the source's frequency changes.
- **Difficulty:** Easy direction, Medium 2–3 mark explanation, Hard 6-mark discussion.

### WV5 · Reflection, refraction and wave data
- **Setup:** wavefronts meeting a boundary (soil and rock, deep and shallow water); data claimed to show a proportionality.
- **Asked:** draw reflected wavefronts; explain the wavelength change across a boundary (speed changes, frequency doesn't); test a stated relationship with data and comment.
- **Marks:** drawing: wavefronts at equal angle and spacing; explanation chain; relationship test: two calculated constants and a conclusion.
- **Answer type:** drawing needed (M-9); `written`; `number` boxes for the constants.
- **Difficulty:** Medium–Hard.

## What this means for the build

1. **Markable now:** `number`, `written`.
2. Needed: **M-17** units with prefixes and standard form; **M-16** formula recall.
3. Needed: **C-6** physics diagrams: wave profiles with a grid, wavefront diagrams, Doppler wavefront patterns.
4. Needed: **M-9** drawing reflected wavefronts; **M-13** multiple choice.
5. **Typical marks:** 2–11.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 3A Units (3.1) | WV2, WV3 |
| 3B Properties of waves, v = fλ, f = 1/T and the Doppler effect (3.2–3.8) | WV1, WV2, WV3, WV4 |
| 3C All waves can be reflected and refracted (3.9) | WV5 |

## Templates (2026-12-22)

`content/physics/templates/p<n>/waves/` (shared logic in `content/physics/lib/waves.ts`): WV1, WV3, WV4, WV5 on both papers.

**Skipped:** measuring amplitude or wavelength on a drawn wave (WV2: C-6), drawing reflected wavefronts (WV5: M-9).
