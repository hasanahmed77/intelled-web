# Pattern catalogue: The electromagnetic spectrum (4PH1, spec 3D)

Written 2026-12-15 from the Pearson papers and mark schemes in `sources/physics/` (Jan 2023 – Jun 2026; examiner reports only for May 2023). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where The electromagnetic spectrum appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Jan 2023 | P2R | Q2 | 6 | EM1 (shortest visible wavelength), EM3 (UV hazard), EM4 (frequency of a radio wave) |
| May 2023 | P1 | Q6 (a(i), a(ii)) | 2 | EM2 (common property), EM3 (x-ray hazard) |
| May 2023 | P1R | Q1 | 7 | EM2 (tick the true statements), EM3 (use and hazard of microwaves and gamma) |
| Nov 2023 | P1 | Q3 | 6 | EM4 (wavelength from a diagram, show-that speed with GHz), EM3 (microwave hazard) |
| Nov 2023 | P1 | Q4 (b) | 2 | EM2 (tick statements about visible light) |
| May 2024 | P1 | Q3 | 10 | EM3 (infrared hazard), EM2 (similarities and differences: visible vs IR), EM4 (time for IR to travel), black vs white surfaces |
| May 2024 | P1R | Q1 | 4 | EM1 (name the missing regions), EM3 (uses of microwaves and gamma) |
| May 2025 | P1 | Q11 (b) | 4 | EM3 (UV in fluorescent lamps: coating, danger if damaged) |
| Jun 2026 | P1 | Q6 | 7 | EM3 (which wave heats an oven), EM2, EM4 (frequency from a wavelength in cm), conduction in food |
| Jun 2026 | P1R | Q4 | 9 | EM4 (label amplitude and wavelength; distance from v = fλ), reflection of microwaves |

Not found: every Paper 2 except Jan 2023 P2R; Jan 2023 P1, P1R; Nov 2024 P1; May 2025 P1R; Nov 2025 P1. **Most Paper 1s: 4–10 marks, many short 1-mark recall items.**

## Patterns

### EM1 · Order of the spectrum
- **Setup:** an incomplete table or list of the spectrum (radio → gamma, or by wavelength/frequency).
- **Asked:** name missing regions; which has a lower frequency than X; which colour has the shortest wavelength.
- **Marks:** B1 each (accepted abbreviations IR, UV; reject "radioactive waves", "purple" for violet).
- **Answer type:** `text` (accepted names); order questions needed: multiple choice (M-13) or an ordering input.
- **Difficulty:** Easy one gap, Medium two gaps or by frequency, Hard colours within visible light.

### EM2 · Properties shared by all EM waves
- **Setup:** two named regions; a list of statements.
- **Asked:** give a common property (same speed in a vacuum, transverse, travel through a vacuum, transfer energy); differences (wavelength, frequency); tick the correct statements.
- **Marks:** B1 each; tick tables: one per correct tick, −1 for extra ticks.
- **Answer type:** `written` (short points with accepted phrasings); tick table needed (M-14).
- **Common mistakes:** "same frequency"; "all can be seen".
- **Difficulty:** Easy one property, Medium two differences, Hard tick table with distractors.

### EM3 · Uses and dangers
- **Setup:** ovens, heating lamps, sterilising, fluorescent lamps, x-ray imaging, sunbeds.
- **Asked:** a use or harmful effect of a named region; which region heats food in an oven; why a UV lamp needs a fluorescent coating; why damage is dangerous.
- **Marks:** B1 each from accepted lists (microwaves: internal heating of tissue; IR: skin burns; UV: skin cancer, eye damage; x-rays and gamma: mutation, cancer).
- **Answer type:** `text` / `written` (accepted lists, reject e.g. "skin cancer" for infrared); multiple choice needed (M-13).
- **Common mistakes:** effects from the wrong region (IR causing cancer).
- **Difficulty:** Easy name a use, Medium a hazard, Hard a 2-mark explanation.

### EM4 · Calculations with EM waves
- **Setup:** a wavelength (cm, m) or a frequency (GHz), c = 3.0 × 10⁸ m/s given; a distance to travel.
- **Asked:** frequency, wavelength or speed (show-that); travel time; distance from wave counts; wavelength or amplitude from a diagram (label with arrows).
- **Marks:** conversion M1, substitution M1, rearrangement M1, A1; −1 POT.
- **Answer type:** `number` (standard form, prefixes, M-17); arrows needed: label on a diagram (M-9).
- **Common mistakes:** GHz as 10⁶; cm not converted.
- **Difficulty:** Easy f from λ in m, Medium with cm or GHz, Hard two steps (distance via a time).

## What this means for the build

1. **Markable now:** `number`, `text`, `written`.
2. Needed: **M-14** tick tables; **M-13** multiple choice.
3. Needed: **M-17** standard form, prefixes (GHz, MHz, nm); **M-16** formula recall.
4. Needed: **C-6** physics diagrams: a spectrum strip with gaps, wave profiles on axes.
5. **Typical marks:** 2–10, Paper 1.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 3D The electromagnetic spectrum: order, uses and dangers (3.10–3.13) | EM1, EM2, EM3, EM4 |

## Templates (2026-12-21)

Both papers: `content/physics/templates/p<n>/electromagnetic-spectrum/` (shared logic in `content/physics/lib/electromagnetic-spectrum.ts`). EM1–EM4 are covered. The spectrum strip is written as text with word gaps (M-15); ordering uses the order input, uses the match input, and true statements the select input (M-14).

**Skipped until C-6 and M-9:** a drawn spectrum strip, and labelling the wavelength or amplitude on a wave diagram (EM4).
